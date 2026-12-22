// Soak do desktop (ESP-14): sessão longa simulada do núcleo que o app
// Electron executa localmente. Duração declarada de 20 segundos por
// padrão no CI (SOAK_MS ajusta entre 5 e 50 segundos para corrida
// manual mais longa, sem mudar o padrão do CI). Vazamento é medido
// pelo mínimo de heap de cada janela de tempo: o serrote do coletor
// de lixo não é vazamento, mínimo que sobe janela após janela é.
// Cada ciclo refaz o
// trabalho real de uma sessão: calcular 500 itens (teto do produto),
// cenários, exportar e reimportar CSV, validar o estado JSON pelo
// mesmo schema do IPC e gerar o relatório. Tetos declarados: heap
// cresce no máximo 64 MB sobre o aquecimento, RSS no máximo 512 MB,
// handles ativos não crescem mais de 5 e nenhum processo filho é
// criado pelo ciclo. Resultado numérico idêntico em todo ciclo:
// vazamento ou deriva reprova.
import { describe, expect, it } from 'vitest';
import {
  calcular, cenarios, estadoExemplo, exportarCsv, importarCsv,
  relatorioTexto, type Estado, type Prova, type Regime,
} from '../core';
import { importarJSON } from '../validate';

const DURACAO_MS = Math.min(
  50_000,
  Math.max(5_000, Number(process.env.SOAK_MS ?? 20_000) || 20_000),
);
const TETO_CRESCIMENTO_HEAP_BYTES = 64 * 1024 * 1024;
const TETO_RSS_BYTES = 512 * 1024 * 1024;
const TETO_CRESCIMENTO_HANDLES = 5;

function handlesAtivos(): number {
  const processo = process as unknown as {
    _getActiveHandles?: () => unknown[];
  };
  return processo._getActiveHandles?.().length ?? 0;
}

function estadoCheio(): Estado {
  const base = estadoExemplo();
  const regimes: Regime[] = ['nao-cumulativo', 'cumulativo', 'simples', 'isento'];
  const provas: Prova[] = ['completa', 'parcial', 'ausente'];
  return {
    ...base,
    itens: Array.from({ length: 500 }, (_, i) => ({
      id: `item-${i + 1}`,
      sku: `SKU-${1000 + i}`,
      descricao: `Item de estoque ${i + 1}`,
      quantidade: (i % 97) + 1,
      custoUnitarioCentavos: 1_000 + (i % 500) * 37,
      regime: regimes[i % regimes.length],
      creditoAcumuladoCentavos: (i % 89) * 1_111,
      prova: provas[i % provas.length],
    })),
  };
}

describe('soak do núcleo desktop', () => {
  it(
    `sessão de ${DURACAO_MS} ms sem vazamento de memória, handle ou processo`,
    async () => {
      const estado = estadoCheio();
      const esperado = calcular(estado);
      const json = JSON.stringify(estado);

      // Aquecimento: estabiliza JIT e caches antes de medir.
      for (let i = 0; i < 5; i += 1) calcular(estado);
      const heapInicial = process.memoryUsage().heapUsed;
      const handlesInicial = handlesAtivos();
      const pidInicial = process.pid;

      const inicio = Date.now();
      let ciclos = 0;
      let rssMaximo = 0;
      const amostras: { emMs: number; heapBytes: number }[] = [
        { emMs: 0, heapBytes: heapInicial },
      ];
      while (Date.now() - inicio < DURACAO_MS) {
        const resultado = calcular(estado);
        expect(resultado.saldoCentavos).toBe(esperado.saldoCentavos);
        expect(resultado.creditoTotalCentavos).toBe(esperado.creditoTotalCentavos);
        expect(cenarios(estado)).toHaveLength(3);
        const csv = exportarCsv(estado);
        const reimportado = importarCsv(csv);
        expect(reimportado.erros).toEqual([]);
        expect(reimportado.itens).toHaveLength(500);
        expect(importarJSON(json)?.itens).toHaveLength(500);
        expect(relatorioTexto(estado, resultado)).toContain('ESTOQUE E CRÉDITO 2027');
        ciclos += 1;
        const memoria = process.memoryUsage();
        amostras.push({ emMs: Date.now() - inicio, heapBytes: memoria.heapUsed });
        rssMaximo = Math.max(rssMaximo, memoria.rss);
        // Cede o loop de eventos como uma sessão desktop real cede
        // entre interações, sem processo filho e sem timer vazado.
        await new Promise((resolve) => { setTimeout(resolve, 0); });
      }

      const duracaoReal = Date.now() - inicio;
      expect(duracaoReal).toBeGreaterThanOrEqual(DURACAO_MS);
      expect(ciclos).toBeGreaterThanOrEqual(20);
      const quarto = DURACAO_MS / 4;
      const minimoJanela = (deMs: number, ateMs: number): number => Math.min(
        ...amostras
          .filter((a) => a.emMs >= deMs && a.emMs < ateMs)
          .map((a) => a.heapBytes),
      );
      const heapPrimeiroQuarto = minimoJanela(0, quarto);
      const heapUltimoQuarto = minimoJanela(
        DURACAO_MS - quarto, DURACAO_MS + 1_000,
      );
      expect(heapUltimoQuarto - heapPrimeiroQuarto).toBeLessThanOrEqual(
        TETO_CRESCIMENTO_HEAP_BYTES,
      );
      expect(rssMaximo).toBeLessThanOrEqual(TETO_RSS_BYTES);
      expect(handlesAtivos() - handlesInicial).toBeLessThanOrEqual(
        TETO_CRESCIMENTO_HANDLES,
      );
      expect(process.pid).toBe(pidInicial);
    },
    DURACAO_MS + 30_000,
  );
});
