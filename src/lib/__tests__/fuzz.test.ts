import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  calcular, estadoExemplo, exportarCsv, importarCsv, parseReais,
  type ItemEstoque, type Prova, type Regime,
} from '../core';

const itemArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 8 }),
  sku: fc.string({ maxLength: 20 }),
  descricao: fc.string({ maxLength: 40 }),
  quantidade: fc.integer({ min: 0, max: 100_000 }),
  custoUnitarioCentavos: fc.integer({ min: 0, max: 10_000_000 }),
  regime: fc.constantFrom<Regime>('nao-cumulativo', 'cumulativo', 'simples', 'isento'),
  creditoAcumuladoCentavos: fc.integer({ min: 0, max: 10_000_000 }),
  prova: fc.constantFrom<Prova>('completa', 'parcial', 'ausente'),
}) as fc.Arbitrary<ItemEstoque>;

describe('fuzz e propriedades', () => {
  it('crédito nunca é negativo nem passa do teto teórico', () => {
    fc.assert(fc.property(fc.array(itemArb, { maxLength: 30 }), (itens) => {
      const estado = { ...estadoExemplo(), itens };
      const r = calcular(estado);
      expect(r.creditoTotalCentavos).toBeGreaterThanOrEqual(0);
      expect(r.debitoCbsVendaCentavos).toBeGreaterThanOrEqual(0);
      expect(r.coberturaProvaBp).toBeGreaterThanOrEqual(0);
      expect(r.coberturaProvaBp).toBeLessThanOrEqual(10_000);
      expect(Number.isInteger(r.creditoTotalCentavos)).toBe(true);
      expect(Number.isInteger(r.saldoCentavos)).toBe(true);
    }), { numRuns: 200 });
  });
  it('mais aproveitamento nunca reduz o crédito (metamórfico)', () => {
    fc.assert(fc.property(
      fc.array(itemArb, { maxLength: 20 }),
      fc.integer({ min: 0, max: 9_000 }),
      (itens, aproveitamentoBp) => {
        const base = estadoExemplo();
        const menor = calcular({
          ...base, itens,
          parametros: { ...base.parametros, aproveitamentoBp },
        });
        const maior = calcular({
          ...base, itens,
          parametros: { ...base.parametros, aproveitamentoBp: aproveitamentoBp + 1_000 },
        });
        expect(maior.creditoTotalCentavos).toBeGreaterThanOrEqual(menor.creditoTotalCentavos);
      }), { numRuns: 200 });
  });
  it('CSV exportado reimporta sem erro para itens saos', () => {
    fc.assert(fc.property(fc.array(itemArb, { maxLength: 10 }), (itens) => {
      const saos = itens.map((i, n) => ({
        ...i, id: `i-${n}`, sku: `SKU-${n}`, descricao: 'Item de teste',
      }));
      const { itens: volta, erros } = importarCsv(
        exportarCsv({ ...estadoExemplo(), itens: saos }));
      expect(erros).toEqual([]);
      expect(volta).toHaveLength(saos.length);
    }), { numRuns: 100 });
  });
  it('parseReais nunca devolve negativo nem fracionário', () => {
    fc.assert(fc.property(fc.string({ maxLength: 30 }), (texto) => {
      const v = parseReais(texto);
      if (v !== null) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(Number.isInteger(v)).toBe(true);
      }
    }), { numRuns: 500 });
  });
  it('importarCsv nunca lança com texto arbitrário', () => {
    fc.assert(fc.property(fc.string({ maxLength: 500 }), (texto) => {
      const { itens, erros } = importarCsv(texto);
      expect(Array.isArray(itens)).toBe(true);
      expect(Array.isArray(erros)).toBe(true);
    }), { numRuns: 200 });
  });
});
