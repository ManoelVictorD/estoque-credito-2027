// Estoque e Crédito 2027: núcleo de cálculo puro (sem DOM, sem rede).
// A CBS substitui PIS/Cofins em 01/01/2027 (alíquota-padrão de 10,4%,
// Resolução do Senado 61/2026, parâmetro editável com fonte e validade).
// O fechamento de estoques e créditos acumulados de 2026 vence na virada.
// Tudo em centavos inteiros e pontos-base (bp): nenhum float de dinheiro.
// Estimativa educativa: não substitui a conferência contábil.

export const LIMITES = {
  empresa: 120, campo: 200, valorCentavos: 9_000_000_000_00,
  itens: 500, checklist: 40, csvLinhas: 500, quantidade: 10_000_000, bp: 10_000,
} as const;

export type Regime = 'nao-cumulativo' | 'cumulativo' | 'simples' | 'isento';
export type Prova = 'completa' | 'parcial' | 'ausente';

export interface ItemEstoque {
  id: string; sku: string; descricao: string; quantidade: number;
  custoUnitarioCentavos: number; regime: Regime;
  creditoAcumuladoCentavos: number; prova: Prova;
}
export interface Parametros {
  cbsBp: number; pisBp: number; cofinsBp: number; aproveitamentoBp: number;
  margemVendaBp: number; fonte: string; atualizadoEm: string; validade: string;
}
export interface ItemChecklist {
  id: string; descricao: string; responsavel: string; feito: boolean;
}
export interface Estado {
  versao: 1; empresa: string; itens: ItemEstoque[];
  parametros: Parametros; checklist: ItemChecklist[];
}

export function aplicarBp(centavos: number, bp: number): number {
  return Math.round((centavos * bp) / 10_000);
}
export function fatorProvaBp(prova: Prova): number {
  if (prova === 'completa') return 10_000;
  if (prova === 'parcial') return 5_000;
  return 0;
}
export function geraCredito(regime: Regime): boolean {
  return regime === 'nao-cumulativo';
}

export interface LinhaResultado {
  id: string; valorEstoqueCentavos: number; creditoEstoqueCentavos: number;
  creditoAcumuladoAproveitavelCentavos: number; creditoTotalCentavos: number;
  debitoCbsVendaCentavos: number;
}
export interface Resultado {
  itens: number; unidades: number; valorEstoqueCentavos: number;
  creditoEstoqueCentavos: number; creditoAcumuladoInformadoCentavos: number;
  creditoAcumuladoAproveitavelCentavos: number; creditoTotalCentavos: number;
  debitoCbsVendaCentavos: number; saldoCentavos: number;
  itensSemProva: number; itensProvaParcial: number;
  valorSemProvaCentavos: number; coberturaProvaBp: number;
  linhas: LinhaResultado[];
}

export function calcular(estado: Estado): Resultado {
  const p = estado.parametros;
  const aliquotaPisCofinsBp = p.pisBp + p.cofinsBp;
  const linhas: LinhaResultado[] = estado.itens.map((item) => {
    const valorEstoque = item.quantidade * item.custoUnitarioCentavos;
    const fator = fatorProvaBp(item.prova);
    const creditoEstoqueBruto = geraCredito(item.regime)
      ? aplicarBp(valorEstoque, aliquotaPisCofinsBp) : 0;
    const creditoEstoque = aplicarBp(aplicarBp(creditoEstoqueBruto, p.aproveitamentoBp), fator);
    const creditoAcumulado = geraCredito(item.regime)
      ? aplicarBp(aplicarBp(item.creditoAcumuladoCentavos, p.aproveitamentoBp), fator) : 0;
    const precoVenda = valorEstoque + aplicarBp(valorEstoque, p.margemVendaBp);
    return {
      id: item.id, valorEstoqueCentavos: valorEstoque,
      creditoEstoqueCentavos: creditoEstoque,
      creditoAcumuladoAproveitavelCentavos: creditoAcumulado,
      creditoTotalCentavos: creditoEstoque + creditoAcumulado,
      debitoCbsVendaCentavos: aplicarBp(precoVenda, p.cbsBp),
    };
  });
  const soma = (f: (l: LinhaResultado) => number) => linhas.reduce((s, l) => s + f(l), 0);
  const valorEstoque = soma((l) => l.valorEstoqueCentavos);
  const creditoTotal = soma((l) => l.creditoTotalCentavos);
  const debito = soma((l) => l.debitoCbsVendaCentavos);
  const valorComProva = estado.itens.reduce((s, item, i) => (
    item.prova === 'completa' ? s + linhas[i].valorEstoqueCentavos : s), 0);
  return {
    itens: estado.itens.length,
    unidades: estado.itens.reduce((s, i) => s + i.quantidade, 0),
    valorEstoqueCentavos: valorEstoque,
    creditoEstoqueCentavos: soma((l) => l.creditoEstoqueCentavos),
    creditoAcumuladoInformadoCentavos: estado.itens.reduce(
      (s, i) => s + i.creditoAcumuladoCentavos, 0),
    creditoAcumuladoAproveitavelCentavos: soma((l) => l.creditoAcumuladoAproveitavelCentavos),
    creditoTotalCentavos: creditoTotal,
    debitoCbsVendaCentavos: debito,
    saldoCentavos: creditoTotal - debito,
    itensSemProva: estado.itens.filter((i) => i.prova === 'ausente').length,
    itensProvaParcial: estado.itens.filter((i) => i.prova === 'parcial').length,
    valorSemProvaCentavos: estado.itens.reduce((s, item, i) => (
      item.prova === 'ausente' ? s + linhas[i].valorEstoqueCentavos : s), 0),
    coberturaProvaBp: valorEstoque > 0 ? Math.round((valorComProva / valorEstoque) * 10_000) : 0,
    linhas,
  };
}

export interface Cenario { nome: string; descricao: string; resultado: Resultado; }

export function cenarios(estado: Estado): Cenario[] {
  const variar = (aproveitamentoBp: number, margemDeltaBp: number): Estado => ({
    ...estado,
    parametros: {
      ...estado.parametros,
      aproveitamentoBp: Math.min(10_000, Math.max(0, aproveitamentoBp)),
      margemVendaBp: Math.min(10_000, Math.max(0, estado.parametros.margemVendaBp + margemDeltaBp)),
    },
  });
  const base = estado.parametros.aproveitamentoBp;
  return [
    { nome: 'Conservador', descricao: 'Aproveitamento 20 p.p. menor e margem de venda 10 p.p. maior', resultado: calcular(variar(base - 2_000, 1_000)) },
    { nome: 'Base', descricao: 'Os parâmetros digitados, sem ajuste', resultado: calcular(estado) },
    { nome: 'Prova completa', descricao: 'Aproveitamento 10 p.p. maior, como se a prova documental fechasse', resultado: calcular(variar(base + 1_000, 0)) },
  ];
}

export function parametrosVencidos(p: Parametros, hojeIso: string): boolean {
  return p.validade < hojeIso;
}
export const PRAZO_VIRADA = '2027-01-01';
export function diasParaVirada(hojeIso: string): number {
  const ms = Date.parse(`${PRAZO_VIRADA}T00:00:00Z`) - Date.parse(`${hojeIso}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function checklistPadrao(): ItemChecklist[] {
  const itens = [
    'Inventário físico de 31/12/2026 contado, assinado e conciliado com o sistema',
    'NF-e de entrada de cada item do estoque arquivadas e vinculadas ao SKU',
    'SPED Contribuições e EFD-ICMS/IPI de 2026 transmitidos e recibos guardados',
    'Créditos acumulados de PIS/Cofins conferidos conta a conta com o contador',
    'Itens sem prova documental regularizados ou excluídos da estimativa',
    'Regime de cada item confirmado (não cumulativo, cumulativo, Simples ou isento)',
    'Relatório do fechamento impresso, assinado e guardado com responsável e data',
    'Parâmetros da CBS conferidos na fonte oficial vigente antes de 01/01/2027',
  ];
  return itens.map((descricao, i) => ({ id: `item-${i + 1}`, descricao, responsavel: '', feito: false }));
}

export function estadoExemplo(): Estado {
  return {
    versao: 1,
    empresa: 'Distribuidora exemplo (fictícia)',
    itens: [
      { id: 'item-1', sku: 'SKU-1001', descricao: 'Caixa de parafusos sextavados', quantidade: 420, custoUnitarioCentavos: 8_450, regime: 'nao-cumulativo', creditoAcumuladoCentavos: 312_000, prova: 'completa' },
      { id: 'item-2', sku: 'SKU-2044', descricao: 'Rolo de cabo flexível 2,5 mm', quantidade: 180, custoUnitarioCentavos: 21_900, regime: 'nao-cumulativo', creditoAcumuladoCentavos: 148_500, prova: 'parcial' },
      { id: 'item-3', sku: 'SKU-3110', descricao: 'Tinta acrílica fosca 18 L', quantidade: 96, custoUnitarioCentavos: 32_750, regime: 'cumulativo', creditoAcumuladoCentavos: 0, prova: 'completa' },
      { id: 'item-4', sku: 'SKU-4020', descricao: 'Kit de vedação hidráulica', quantidade: 260, custoUnitarioCentavos: 5_980, regime: 'nao-cumulativo', creditoAcumuladoCentavos: 96_200, prova: 'ausente' },
      { id: 'item-5', sku: 'SKU-5090', descricao: 'Manual impresso de instalação', quantidade: 75, custoUnitarioCentavos: 1_240, regime: 'isento', creditoAcumuladoCentavos: 0, prova: 'completa' },
    ],
    parametros: {
      cbsBp: 1_040, pisBp: 165, cofinsBp: 760, aproveitamentoBp: 8_500, margemVendaBp: 3_500,
      fonte: 'CBS de 10,4% pela Resolução do Senado 61/2026 e PIS/Cofins não cumulativos de 1,65% e 7,6%: confira a regra vigente com o contador antes do fechamento',
      atualizadoEm: '2026-12-19', validade: '2027-01-31',
    },
    checklist: checklistPadrao(),
  };
}

export function estadoVazio(): Estado {
  const base = estadoExemplo();
  return { ...base, empresa: '', itens: [], checklist: checklistPadrao() };
}

const REGIMES: Regime[] = ['nao-cumulativo', 'cumulativo', 'simples', 'isento'];
const PROVAS: Prova[] = ['completa', 'parcial', 'ausente'];

export function importarCsv(texto: string): { itens: ItemEstoque[]; erros: string[] } {
  const itens: ItemEstoque[] = [];
  const erros: string[] = [];
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const [i, linha] of linhas.entries()) {
    if (i === 0 && /^sku\b/i.test(linha)) continue;
    if (itens.length >= LIMITES.csvLinhas) { erros.push('Limite de linhas do CSV atingido.'); break; }
    const partes = linha.split(';').map((p) => p.trim());
    if (partes.length !== 7) {
      erros.push(`Linha ${i + 1}: formato esperado sku;descricao;quantidade;custo_unitario;regime;credito_acumulado;prova.`);
      continue;
    }
    const quantidade = Number(partes[2]);
    const custo = parseReais(partes[3]);
    const credito = parseReais(partes[5]);
    const regime = partes[4].toLowerCase() as Regime;
    const prova = partes[6].toLowerCase() as Prova;
    if (!partes[0] || !partes[1] || !Number.isInteger(quantidade)
      || quantidade < 0 || quantidade > LIMITES.quantidade
      || custo === null || credito === null
      || !REGIMES.includes(regime) || !PROVAS.includes(prova)) {
      erros.push(`Linha ${i + 1}: valor inválido, regime ou prova desconhecidos.`);
      continue;
    }
    itens.push({
      id: `csv-${itens.length + 1}`, sku: partes[0].slice(0, 60),
      descricao: partes[1].slice(0, 200), quantidade,
      custoUnitarioCentavos: custo, regime,
      creditoAcumuladoCentavos: credito, prova,
    });
  }
  return { itens, erros };
}

export function exportarCsv(estado: Estado): string {
  const reais = (c: number) => (c / 100).toFixed(2).replace('.', ',');
  // Célula de texto nunca vira fórmula de planilha: prefixo de apóstrofo
  // em valor que começa com =, +, -, @, tab ou retorno (pentest
  // dedicado de 2026-12-23).
  const celula = (texto: string) => {
    const limpo = texto.replace(/;/g, ',');
    return /^[=+\-@\t\r]/.test(limpo) ? `'${limpo}` : limpo;
  };
  const linhas = ['sku;descricao;quantidade;custo_unitario;regime;credito_acumulado;prova'];
  for (const item of estado.itens) {
    linhas.push([
      celula(item.sku), celula(item.descricao),
      String(item.quantidade), reais(item.custoUnitarioCentavos), item.regime,
      reais(item.creditoAcumuladoCentavos), item.prova,
    ].join(';'));
  }
  return linhas.join('\n');
}

export function parseReais(texto: string): number | null {
  const limpo = texto.replace(/^R\$\s?/, '').replace(/\./g, '').replace(',', '.').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const centavos = Math.round(Number(limpo) * 100);
  return centavos <= LIMITES.valorCentavos ? centavos : null;
}

export function formatarReais(centavos: number): string {
  const sinal = centavos < 0 ? '−' : '';
  const abs = Math.abs(centavos);
  const inteiro = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sinal}R$ ${inteiro},${String(abs % 100).padStart(2, '0')}`;
}

export function formatarBp(bp: number): string {
  return `${(bp / 100).toFixed(2).replace('.', ',')}%`;
}

export function relatorioTexto(estado: Estado, r: Resultado): string {
  return [
    'ESTOQUE E CRÉDITO 2027: relatório do fechamento (estimativa, exige conferência contábil)',
    `Empresa: ${estado.empresa || '(sem nome)'} · itens ${r.itens} · unidades ${r.unidades}`,
    `Parâmetros: ${estado.parametros.fonte} · atualizados em ${estado.parametros.atualizadoEm} · validade ${estado.parametros.validade}`,
    `Valor do estoque em 31/12/2026: ${formatarReais(r.valorEstoqueCentavos)}`,
    `Crédito estimado sobre o estoque: ${formatarReais(r.creditoEstoqueCentavos)}`,
    `Crédito acumulado informado: ${formatarReais(r.creditoAcumuladoInformadoCentavos)} · aproveitável estimado: ${formatarReais(r.creditoAcumuladoAproveitavelCentavos)}`,
    `Crédito total estimado: ${formatarReais(r.creditoTotalCentavos)}`,
    `Débito de CBS estimado na venda do estoque: ${formatarReais(r.debitoCbsVendaCentavos)}`,
    `Saldo estimado (crédito menos débito): ${formatarReais(r.saldoCentavos)}`,
    `Prova documental: cobertura de ${formatarBp(r.coberturaProvaBp)} do valor · ${r.itensSemProva} item(ns) sem prova · ${r.itensProvaParcial} com prova parcial`,
    'Regra aplicada: só regime não cumulativo credita; prova completa reconhece 100%, parcial 50% e ausente 0% na estimativa, antes do aproveitamento informado.',
    'Virada: CBS substitui PIS/Cofins em 01/01/2027. Confira inventário, NF-e e SPED com o contador.',
  ].join('\n');
}
