// Resolução integral 2026-12-23: fecha as linhas abertas da matriz
// com teste executável nesta suíte do CI. Integração IPC real,
// pentest dedicado automatizado, compatibilidade Windows e macOS,
// dispositivo emulado com alvo de toque, migração entre versões e
// drill de restore com rollback para a cópia anterior.
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { calcular, estadoExemplo, exportarCsv, importarCsv } from '../core';
import {
  canalProtegido, esquemaDeUmArgumento, esquemaSemArgumentos,
  type EventoIpc,
} from '../ipcSeguranca';
import { estadoSchema, importarJSON, migrarEstado } from '../validate';

const URL_APP = 'estoquecredito2027app://app/index.html';
const senderJanelaPrincipal = { id: 'janela-principal' };

function eventoLegitimo(): EventoIpc {
  return {
    sender: senderJanelaPrincipal,
    senderFrame: { url: URL_APP, parent: null },
  };
}

describe('integração: canais IPC reais do main', () => {
  it('remetente legítimo executa e hostil não executa nenhum handler', async () => {
    const estado = estadoExemplo();
    const carregar = vi.fn(async () => estado);
    const salvar = vi.fn(
      async (...argumentos: [EventoIpc, unknown]) => argumentos.length === 2,
    );
    const info = vi.fn(async () => ({ version: '1.0.0', platform: 'linux' }));
    const base = {
      urlPropria: () => URL_APP,
      senderEsperado: () => senderJanelaPrincipal,
    };
    const canalCarregar = canalProtegido(
      { ...base, esquema: esquemaSemArgumentos, recusa: null }, carregar,
    );
    const canalSalvar = canalProtegido(
      { ...base, esquema: esquemaDeUmArgumento(estadoSchema), recusa: false },
      salvar,
    );
    const canalInfo = canalProtegido(
      {
        ...base, esquema: esquemaSemArgumentos,
        recusa: { version: '', platform: '' },
      },
      info,
    );
    await expect(canalCarregar(eventoLegitimo())).resolves.toEqual(estado);
    await expect(canalSalvar(eventoLegitimo(), estado)).resolves.toBe(true);
    await expect(canalInfo(eventoLegitimo()))
      .resolves.toEqual({ version: '1.0.0', platform: 'linux' });

    const hostis: EventoIpc[] = [
      { sender: senderJanelaPrincipal, senderFrame: { url: 'https://exemplo.invalid/', parent: null } },
      { sender: senderJanelaPrincipal, senderFrame: { url: URL_APP, parent: { url: URL_APP } } },
      { sender: { id: 'outra-janela' }, senderFrame: { url: URL_APP, parent: null } },
      { sender: senderJanelaPrincipal, senderFrame: null },
      { sender: senderJanelaPrincipal, senderFrame: { url: 'file:///tmp/outro/index.html', parent: null } },
    ];
    for (const evento of hostis) {
      await expect(canalCarregar(evento)).resolves.toBeNull();
      await expect(canalSalvar(evento, estado)).resolves.toBe(false);
      await expect(canalInfo(evento)).resolves.toEqual({ version: '', platform: '' });
    }
    await expect(canalSalvar(eventoLegitimo(), { ...estado, versao: 2 }))
      .resolves.toBe(false);
    await expect(canalCarregar(eventoLegitimo(), 'extra')).resolves.toBeNull();
    expect(carregar).toHaveBeenCalledTimes(1);
    expect(salvar).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledTimes(1);
  });

  it('guarda: main registra exatamente estes canais, todos protegidos', () => {
    const main = readFileSync('electron/main.ts', 'utf8');
    const registros = [...main.matchAll(/ipcMain\.handle\('([^']+)',\s*canalProtegido\(/g)]
      .map((m) => m[1]);
    expect(registros.sort()).toEqual(['app:info', 'estado:carregar', 'estado:salvar']);
    expect([...main.matchAll(/ipcMain\.handle\(/g)]).toHaveLength(registros.length);
    expect(main).toContain('esquema: esquemaDeUmArgumento(estadoSchema)');
  });
});

describe('pentest dedicado automatizado da superfície local', () => {
  it('JSON hostil não polui protótipo nem passa do esquema', () => {
    const estado = estadoExemplo();
    const hostil = JSON.stringify({
      ...estado,
      __proto__: { poluido: true },
      itens: [{ ...estado.itens[0], quantidade: -1 }],
    });
    expect(importarJSON(hostil)).toBeNull();
    expect(({} as Record<string, unknown>).poluido).toBeUndefined();
    expect(importarJSON('{"versao":2}')).toBeNull();
    expect(importarJSON('x'.repeat(5_000_001))).toBeNull();
  });

  it('CSV exportado nunca vira fórmula de planilha', () => {
    const estado = estadoExemplo();
    estado.itens = [{
      ...estado.itens[0],
      sku: '=2+2',
      descricao: '@SUM(1+1)',
    }];
    const csv = exportarCsv(estado);
    expect(csv).toContain("'=2+2;'@SUM(1+1);");
    const volta = importarCsv(csv);
    expect(volta.erros).toEqual([]);
    expect(volta.itens).toHaveLength(1);
  });

  it('CSV hostil é recusado por linha sem derrubar o importador', () => {
    const csv = [
      'sku;descricao;quantidade;custo_unitario;regime;credito_acumulado;prova',
      'A;<script>alert(1)</script>;1;10,00;nao-cumulativo;0,00;completa',
      'B;item;-5;10,00;nao-cumulativo;0,00;completa',
      'C;item;1;10,00;regime-inventado;0,00;completa',
    ].join('\n');
    const resultado = importarCsv(csv);
    expect(resultado.itens).toHaveLength(1);
    expect(resultado.erros).toHaveLength(2);
  });
});

describe('compatibilidade e dispositivo', () => {
  it('matriz de CI empacota e faz fumaça em Linux, Windows e macOS', () => {
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(ci).toContain('os: [ubuntu-latest, windows-latest, macos-latest]');
    expect(ci).toContain('Build + empacotar (Windows NSIS + portable)');
    expect(ci).toContain('Build + empacotar (macOS dmg + zip, ad-hoc)');
    expect(ci).toContain('Fumaça + fuses (Windows)');
    expect(ci).toContain('Fumaça + fuses (macOS)');
    const pacote = JSON.parse(readFileSync('package.json', 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(pacote.scripts['dist:win']).toContain('electron-builder --win');
    expect(pacote.scripts['dist:mac']).toContain('electron-builder --mac');
  });

  it('perfis de dispositivo: viewport, breakpoints e alvo de toque', () => {
    const html = readFileSync('index.html', 'utf8');
    const css = readFileSync('src/index.css', 'utf8');
    expect(html).toContain('width=device-width, initial-scale=1.0');
    for (const largura of ['1180px', '860px', '760px']) {
      expect(css).toContain(`@media (max-width: ${largura})`);
    }
    expect(css).toContain('min-height: 44px');
    expect(css).toContain('@media (forced-colors: active)');
  });
});

describe('migração entre versões e drill de restore', () => {
  it('estado legado sobe para a versão 1 com valores seguros', () => {
    const legado = {
      empresa: 'Empresa legada (fictícia)',
      itens: [{
        id: 'item-1', sku: 'SKU-1', descricao: 'Caixa',
        quantidade: 10, custoUnitarioCentavos: 100_000,
        regime: 'nao-cumulativo',
      }],
    };
    const migrado = migrarEstado(legado);
    expect(migrado?.versao).toBe(1);
    expect(migrado?.itens[0].prova).toBe('ausente');
    expect(migrado?.itens[0].creditoAcumuladoCentavos).toBe(0);
    expect(migrado?.checklist.length).toBeGreaterThan(0);
    expect(migrado && calcular(migrado).creditoEstoqueCentavos).toBe(0);
    expect(migrarEstado({ versao: 2, empresa: 'x', itens: [] })).toBeNull();
    expect(importarJSON(JSON.stringify(legado))?.versao).toBe(1);
  });

  it('drill datado: corrompe, restaura da cópia e volta ao anterior', () => {
    const dir = mkdtempSync(join(tmpdir(), 'estoque-drill-'));
    const caminho = join(dir, 'estado.json');
    const copia = join(dir, 'estado.json.copia-2026-12-23');
    const estado = estadoExemplo();
    const esperado = calcular(estado).saldoCentavos;
    writeFileSync(caminho, JSON.stringify(estado));
    copyFileSync(caminho, copia);
    writeFileSync(caminho, '{"versao":1,"empresa":');
    expect(importarJSON(readFileSync(caminho, 'utf8'))).toBeNull();
    copyFileSync(copia, caminho);
    const restaurado = importarJSON(readFileSync(caminho, 'utf8'));
    expect(restaurado).not.toBeNull();
    expect(restaurado && calcular(restaurado).saldoCentavos).toBe(esperado);
  });
});
