import { describe, expect, it } from 'vitest';
import {
  aplicarBp, calcular, cenarios, checklistPadrao, diasParaVirada, estadoExemplo,
  estadoVazio, exportarCsv, fatorProvaBp, formatarBp, formatarReais, geraCredito,
  importarCsv, parametrosVencidos, parseReais, relatorioTexto, type Estado,
} from '../core';
import { estadoSchema, importarJSON } from '../validate';

function base(): Estado {
  const e = estadoExemplo();
  return {
    ...e,
    itens: [{
      id: 'a', sku: 'A1', descricao: 'Item A', quantidade: 100,
      custoUnitarioCentavos: 10_000, regime: 'nao-cumulativo',
      creditoAcumuladoCentavos: 50_000, prova: 'completa',
    }],
    parametros: { ...e.parametros, aproveitamentoBp: 10_000, margemVendaBp: 0 },
  };
}

describe('regras de crédito', () => {
  it('aplicarBp arredonda em centavos inteiros', () => {
    expect(aplicarBp(10_001, 1_040)).toBe(1_040);
    expect(aplicarBp(0, 9_999)).toBe(0);
  });
  it('fator de prova: completa 100, parcial 50, ausente 0', () => {
    expect(fatorProvaBp('completa')).toBe(10_000);
    expect(fatorProvaBp('parcial')).toBe(5_000);
    expect(fatorProvaBp('ausente')).toBe(0);
  });
  it('só não cumulativo gera crédito', () => {
    expect(geraCredito('nao-cumulativo')).toBe(true);
    expect(geraCredito('cumulativo')).toBe(false);
    expect(geraCredito('simples')).toBe(false);
    expect(geraCredito('isento')).toBe(false);
  });
  it('crédito do estoque usa PIS+Cofins sobre o valor', () => {
    const r = calcular(base());
    expect(r.valorEstoqueCentavos).toBe(1_000_000);
    expect(r.creditoEstoqueCentavos).toBe(92_500);
    expect(r.creditoAcumuladoAproveitavelCentavos).toBe(50_000);
    expect(r.creditoTotalCentavos).toBe(142_500);
  });
  it('débito de CBS usa 10,4% sobre o preço de venda', () => {
    const r = calcular(base());
    expect(r.debitoCbsVendaCentavos).toBe(104_000);
    expect(r.saldoCentavos).toBe(38_500);
  });
  it('margem aumenta o débito', () => {
    const e = base();
    e.parametros.margemVendaBp = 5_000;
    expect(calcular(e).debitoCbsVendaCentavos).toBe(156_000);
  });
  it('prova parcial reconhece metade', () => {
    const e = base();
    e.itens[0].prova = 'parcial';
    expect(calcular(e).creditoTotalCentavos).toBe(71_250);
  });
  it('sem prova o crédito estimado é zero', () => {
    const e = base();
    e.itens[0].prova = 'ausente';
    const r = calcular(e);
    expect(r.creditoTotalCentavos).toBe(0);
    expect(r.itensSemProva).toBe(1);
    expect(r.valorSemProvaCentavos).toBe(1_000_000);
    expect(r.coberturaProvaBp).toBe(0);
  });
  it('cumulativo não credita nem o acumulado informado', () => {
    const e = base();
    e.itens[0].regime = 'cumulativo';
    expect(calcular(e).creditoTotalCentavos).toBe(0);
  });
  it('aproveitamento reduz o crédito', () => {
    const e = base();
    e.parametros.aproveitamentoBp = 5_000;
    expect(calcular(e).creditoTotalCentavos).toBe(71_250);
  });
  it('exemplo fictício fecha com números coerentes', () => {
    const r = calcular(estadoExemplo());
    expect(r.itens).toBe(5);
    expect(r.unidades).toBe(1_031);
    expect(r.itensSemProva).toBe(1);
    expect(r.itensProvaParcial).toBe(1);
    expect(r.creditoTotalCentavos).toBeGreaterThan(0);
    expect(r.coberturaProvaBp).toBeGreaterThan(0);
    expect(r.coberturaProvaBp).toBeLessThan(10_000);
  });
  it('estado vazio zera tudo sem quebrar', () => {
    const r = calcular(estadoVazio());
    expect(r.valorEstoqueCentavos).toBe(0);
    expect(r.saldoCentavos).toBe(0);
    expect(r.coberturaProvaBp).toBe(0);
  });
});

describe('cenários, prazos e frescor', () => {
  it('três cenários ordenados por crédito', () => {
    const lista = cenarios(estadoExemplo());
    expect(lista.map((c) => c.nome)).toEqual(['Conservador', 'Base', 'Prova completa']);
    expect(lista[0].resultado.creditoTotalCentavos)
      .toBeLessThanOrEqual(lista[1].resultado.creditoTotalCentavos);
    expect(lista[2].resultado.creditoTotalCentavos)
      .toBeGreaterThanOrEqual(lista[1].resultado.creditoTotalCentavos);
  });
  it('dias para a virada de 01/01/2027', () => {
    expect(diasParaVirada('2026-12-19')).toBe(13);
    expect(diasParaVirada('2027-01-01')).toBe(0);
    expect(diasParaVirada('2027-01-02')).toBe(-1);
  });
  it('parâmetros vencidos pela validade', () => {
    const p = estadoExemplo().parametros;
    expect(parametrosVencidos(p, '2027-01-31')).toBe(false);
    expect(parametrosVencidos(p, '2027-02-01')).toBe(true);
  });
  it('checklist de prova documental tem 8 itens', () => {
    const lista = checklistPadrao();
    expect(lista).toHaveLength(8);
    expect(lista[0].descricao).toContain('31/12/2026');
    expect(lista.every((i) => !i.feito)).toBe(true);
  });
});

describe('CSV e JSON', () => {
  it('importa CSV válido com cabeçalho', () => {
    const { itens, erros } = importarCsv(
      'sku;descricao;quantidade;custo_unitario;regime;credito_acumulado;prova\n'
      + 'A1;Parafuso;10;12,34;nao-cumulativo;100,00;completa');
    expect(erros).toEqual([]);
    expect(itens).toHaveLength(1);
    expect(itens[0].custoUnitarioCentavos).toBe(1_234);
  });
  it('rejeita linha com regime desconhecido', () => {
    const { itens, erros } = importarCsv('A1;X;1;1,00;outro;0,00;completa');
    expect(itens).toHaveLength(0);
    expect(erros[0]).toContain('Linha 1');
  });
  it('rejeita quantidade fracionária e negativa', () => {
    expect(importarCsv('A1;X;1,5;1,00;simples;0,00;completa').itens).toHaveLength(0);
    expect(importarCsv('A1;X;-2;1,00;simples;0,00;completa').itens).toHaveLength(0);
  });
  it('rejeita formato errado', () => {
    expect(importarCsv('A1;X;1').erros[0]).toContain('formato esperado');
  });
  it('exportar e reimportar preserva os itens', () => {
    const estado = estadoExemplo();
    const { itens, erros } = importarCsv(exportarCsv(estado));
    expect(erros).toEqual([]);
    expect(itens).toHaveLength(estado.itens.length);
    expect(itens[0].sku).toBe(estado.itens[0].sku);
    expect(itens[0].custoUnitarioCentavos).toBe(estado.itens[0].custoUnitarioCentavos);
  });
  it('JSON válido passa no schema e inválido é recusado', () => {
    const estado = estadoExemplo();
    expect(importarJSON(JSON.stringify(estado))?.empresa).toBe(estado.empresa);
    expect(importarJSON('{"versao":2}')).toBeNull();
    expect(importarJSON('não é json')).toBeNull();
    expect(estadoSchema.safeParse({ ...estado, itens: [{ id: 'x' }] }).success).toBe(false);
  });
  it('schema recusa quantidade e valores fora do limite', () => {
    const estado = base();
    estado.itens[0].quantidade = -1;
    expect(estadoSchema.safeParse(estado).success).toBe(false);
    const outro = base();
    outro.parametros.cbsBp = 10_001;
    expect(estadoSchema.safeParse(outro).success).toBe(false);
  });
});

describe('formatação', () => {
  it('parseReais aceita pt-BR e recusa lixo', () => {
    expect(parseReais('1.234,56')).toBe(123_456);
    expect(parseReais('R$ 10,00')).toBe(1_000);
    expect(parseReais('-5,00')).toBeNull();
    expect(parseReais('abc')).toBeNull();
    expect(parseReais('1,234')).toBeNull();
  });
  it('formatarReais e formatarBp em pt-BR', () => {
    expect(formatarReais(123_456)).toBe('R$ 1.234,56');
    expect(formatarReais(-50)).toBe('−R$ 0,50');
    expect(formatarBp(1_040)).toBe('10,40%');
  });
  it('relatório traz regra, fonte e ressalva contábil', () => {
    const estado = estadoExemplo();
    const texto = relatorioTexto(estado, calcular(estado));
    expect(texto).toContain('conferência contábil');
    expect(texto).toContain('Resolução do Senado 61/2026');
    expect(texto).toContain('01/01/2027');
    expect(texto).not.toContain('—');
  });
});
