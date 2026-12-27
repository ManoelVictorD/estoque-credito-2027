// A183: fuse RunAsNode desativado (ESP-08), limitacao adaptativa da
// checagem de atualizacao (ESP-10) e particao de equivalencia do
// credito por regime e prova (ISTQB CTFL 4.2.1, ESP-14).
// Particoes do credito, sem sobreposicao, incluindo invalidas:
// 1 nao cumulativo com prova completa, 2 nao cumulativo com prova
// parcial, 3 nao cumulativo sem prova, 4 cumulativo, 5 simples,
// 6 isento, 7 estoque vazio. Cobertura declarada: 7 de 7.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { calcular, estadoVazio, fatorProvaBp, geraCredito } from '../core';
import type { Estado, ItemEstoque } from '../core';
import { LimitacaoChecagemAtualizacao } from '../limitacaoAtualizacao';

describe('fuse RunAsNode desativado (ESP-08)', () => {
  it('package.json empacota com runAsNode falso e fuses vizinhos fechados', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    const fuses = pkg.build.electronFuses;
    expect(fuses.runAsNode).toBe(false);
    expect(fuses.enableNodeOptionsEnvironmentVariable).toBe(false);
    expect(fuses.enableNodeCliInspectArguments).toBe(false);
    expect(fuses.onlyLoadAppFromAsar).toBe(true);
  });
  it('nenhum codigo do app le ELECTRON_RUN_AS_NODE', () => {
    const main = readFileSync('electron/main.ts', 'utf8');
    expect(main).not.toContain('ELECTRON_RUN_AS_NODE');
  });
});

describe('limitacao adaptativa da checagem (ESP-10)', () => {
  it('sem recusas, a checagem passa', () => {
    const lim = new LimitacaoChecagemAtualizacao({ sorteio: () => 0.99 });
    expect(lim.permitirChecagem()).toBe(true);
    lim.registrarAceito();
    expect(lim.permitirChecagem()).toBe(true);
  });
  it('recusa do servico barra a proxima checagem localmente', () => {
    const lim = new LimitacaoChecagemAtualizacao({ sorteio: () => 0.5 });
    expect(lim.permitirChecagem()).toBe(true);
    lim.registrarRecusado();
    expect(lim.probabilidadeAceitar()).toBe(0);
    expect(lim.permitirChecagem()).toBe(false);
  });
  it('janela de 6 horas nova libera de novo', () => {
    let t = 0;
    const lim = new LimitacaoChecagemAtualizacao({
      agora: () => t,
      sorteio: () => 0.5,
    });
    lim.permitirChecagem();
    lim.registrarRecusado();
    t = 6 * 60 * 60 * 1000;
    expect(lim.permitirChecagem()).toBe(true);
  });
});

function estadoCom(item: Partial<ItemEstoque>): Estado {
  const base = estadoVazio();
  return {
    ...base,
    itens: [
      {
        id: 'i1',
        sku: 'SKU-1',
        descricao: 'Item de teste',
        quantidade: 10,
        custoUnitarioCentavos: 100_000,
        regime: 'nao-cumulativo',
        creditoAcumuladoCentavos: 0,
        prova: 'completa',
        ...item,
      },
    ],
  };
}

describe('particao de equivalencia do credito (ESP-14)', () => {
  it('particao 1: nao cumulativo com prova completa gera credito cheio', () => {
    const r = calcular(estadoCom({}));
    expect(geraCredito('nao-cumulativo')).toBe(true);
    expect(fatorProvaBp('completa')).toBe(10_000);
    expect(r.creditoTotalCentavos).toBeGreaterThan(0);
    expect(r.coberturaProvaBp).toBe(10_000);
  });
  it('particao 2: prova parcial corta o credito pela metade', () => {
    const cheio = calcular(estadoCom({})).creditoTotalCentavos;
    const parcial = calcular(estadoCom({ prova: 'parcial' })).creditoTotalCentavos;
    expect(fatorProvaBp('parcial')).toBe(5_000);
    expect(parcial).toBeLessThan(cheio);
    expect(parcial).toBeGreaterThan(0);
  });
  it('particao 3: sem prova, credito zero e item contado', () => {
    const r = calcular(estadoCom({ prova: 'ausente' }));
    expect(fatorProvaBp('ausente')).toBe(0);
    expect(r.creditoTotalCentavos).toBe(0);
    expect(r.itensSemProva).toBe(1);
  });
  it('particao 4: regime cumulativo nao gera credito', () => {
    expect(geraCredito('cumulativo')).toBe(false);
    expect(calcular(estadoCom({ regime: 'cumulativo' })).creditoTotalCentavos).toBe(0);
  });
  it('particao 5: Simples nao gera credito', () => {
    expect(geraCredito('simples')).toBe(false);
    expect(calcular(estadoCom({ regime: 'simples' })).creditoTotalCentavos).toBe(0);
  });
  it('particao 6: isento nao gera credito', () => {
    expect(geraCredito('isento')).toBe(false);
    expect(calcular(estadoCom({ regime: 'isento' })).creditoTotalCentavos).toBe(0);
  });
  it('particao 7: estoque vazio fecha em zero sem dividir por zero', () => {
    const r = calcular(estadoVazio());
    expect(r.valorEstoqueCentavos).toBe(0);
    expect(r.coberturaProvaBp).toBe(0);
    expect(r.saldoCentavos).toBe(0);
  });
});
