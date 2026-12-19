// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { LIMITES } from './core';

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

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
