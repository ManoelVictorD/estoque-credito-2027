// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { checklistPadrao, estadoExemplo, LIMITES } from './core';

const centavos = z.number().int().min(0).max(LIMITES.valorCentavos);
const bp = z.number().int().min(0).max(LIMITES.bp);
const dataIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const itemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  sku: z.string().trim().max(60),
  descricao: z.string().trim().max(LIMITES.campo),
  quantidade: z.number().int().min(0).max(LIMITES.quantidade),
  custoUnitarioCentavos: centavos,
  regime: z.enum(['nao-cumulativo', 'cumulativo', 'simples', 'isento']),
  creditoAcumuladoCentavos: centavos,
  prova: z.enum(['completa', 'parcial', 'ausente']),
});

export const parametrosSchema = z.object({
  cbsBp: bp, pisBp: bp, cofinsBp: bp, aproveitamentoBp: bp, margemVendaBp: bp,
  fonte: z.string().trim().max(400),
  atualizadoEm: dataIso, validade: dataIso,
});

export const itemChecklistSchema = z.object({
  id: z.string().trim().min(1).max(60),
  descricao: z.string().trim().max(300),
  responsavel: z.string().trim().max(80),
  feito: z.boolean(),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  empresa: z.string().trim().max(LIMITES.empresa),
  itens: z.array(itemSchema).max(LIMITES.itens),
  parametros: parametrosSchema,
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist),
});

// Migração entre versões (2026-12-23): estado antigo sem versao ou
// com versao 0, itens sem prova e sem crédito acumulado, sem
// parâmetros e sem checklist, sobe para a versão 1 com valores
// seguros: prova ausente (nenhum crédito sem prova), crédito zero,
// parâmetros e checklist padrão atuais. Versão futura ou forma
// desconhecida continua recusada, nunca adivinhada.
const itemLegadoSchema = z.object({
  id: z.string().trim().min(1).max(60),
  sku: z.string().trim().max(60),
  descricao: z.string().trim().max(LIMITES.campo),
  quantidade: z.number().int().min(0).max(LIMITES.quantidade),
  custoUnitarioCentavos: centavos,
  regime: z.enum(['nao-cumulativo', 'cumulativo', 'simples', 'isento']),
  creditoAcumuladoCentavos: centavos.optional(),
  prova: z.enum(['completa', 'parcial', 'ausente']).optional(),
});

const estadoLegadoSchema = z.object({
  versao: z.literal(0).optional(),
  empresa: z.string().trim().max(LIMITES.empresa),
  itens: z.array(itemLegadoSchema).max(LIMITES.itens),
  parametros: parametrosSchema.optional(),
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist).optional(),
});

export function migrarEstado(bruto: unknown) {
  const atual = estadoSchema.safeParse(bruto);
  if (atual.success) return atual.data;
  const legado = estadoLegadoSchema.safeParse(bruto);
  if (!legado.success) return null;
  const padrao = estadoExemplo();
  const migrado = {
    versao: 1 as const,
    empresa: legado.data.empresa,
    itens: legado.data.itens.map((item) => ({
      ...item,
      creditoAcumuladoCentavos: item.creditoAcumuladoCentavos ?? 0,
      prova: item.prova ?? ('ausente' as const),
    })),
    parametros: legado.data.parametros ?? padrao.parametros,
    checklist: legado.data.checklist ?? checklistPadrao(),
  };
  const conferido = estadoSchema.safeParse(migrado);
  return conferido.success ? conferido.data : null;
}

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    return migrarEstado(JSON.parse(texto));
  } catch {
    return null;
  }
}
