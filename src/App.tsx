import { useEffect, useMemo, useState } from 'react';
import {
  calcular, cenarios, diasParaVirada, estadoExemplo, estadoVazio, exportarCsv,
  formatarBp, formatarReais, importarCsv, parametrosVencidos, parseReais,
  relatorioTexto, type Estado, type ItemEstoque, type Prova, type Regime,
} from './lib/core';
import { estadoSchema, importarJSON } from './lib/validate';
import { cifrarTexto, decifrarTexto, ehCifrado } from './lib/cofre';

declare global {
  interface Window {
    estoqueCredito?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'estoque-credito-2027-estado-v1';
const hojeIso = () => new Date().toISOString().slice(0, 10);
const REGIMES: Array<[Regime, string]> = [
  ['nao-cumulativo', 'Não cumulativo'], ['cumulativo', 'Cumulativo'],
  ['simples', 'Simples'], ['isento', 'Isento'],
];
const PROVAS: Array<[Prova, string]> = [
  ['completa', 'Completa'], ['parcial', 'Parcial'], ['ausente', 'Ausente'],
];

function CampoReais(props: {
  rotulo: string; centavos: number; aoMudar: (centavos: number) => void; id: string;
}) {
  const [texto, setTexto] = useState((props.centavos / 100).toFixed(2).replace('.', ','));
  return (
    <div className="campo">
      <label htmlFor={props.id}>{props.rotulo}</label>
      <input id={props.id} inputMode="decimal" value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          const v = parseReais(texto);
          if (v !== null) props.aoMudar(v);
          else setTexto((props.centavos / 100).toFixed(2).replace('.', ','));
        }} />
    </div>
  );
}

function CampoPercentual(props: {
  rotulo: string; bp: number; aoMudar: (bp: number) => void; id: string; ajuda?: string;
}) {
  const [texto, setTexto] = useState((props.bp / 100).toFixed(2).replace('.', ','));
  return (
    <div className="campo">
      <label htmlFor={props.id}>{props.rotulo} (%)</label>
      <input id={props.id} inputMode="decimal" value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          const v = Number(texto.replace(',', '.'));
          if (Number.isFinite(v) && v >= 0 && v <= 100) props.aoMudar(Math.round(v * 100));
          else setTexto((props.bp / 100).toFixed(2).replace('.', ','));
        }} />
      {props.ajuda ? <small>{props.ajuda}</small> : null}
    </div>
  );
}

function EsqueletoCarregando() {
  return (
    <>
      <div className="esqueleto esqueleto-aviso" aria-hidden="true" />
      <p className="carregando" role="status" aria-label="Carregando o inventário salvo">
        Carregando o inventário salvo…
      </p>
      <div className="grade" aria-hidden="true">
        {[0, 1, 2].map((cartao) => (
          <section key={cartao} className={`cartao esqueleto-cartao esqueleto-cartao-${cartao}`}>
            <div className="esqueleto esqueleto-titulo" />
            {Array.from({ length: 7 }, (_, linha) => (
              <div key={linha} className={`esqueleto esqueleto-linha${linha % 3 === 2 ? ' curta' : ''}`} />
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => estadoExemplo());
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [csv, setCsv] = useState(
    'sku;descricao;quantidade;custo_unitario;regime;credito_acumulado;prova\n'
    + 'SKU-1001;Caixa de parafusos;420;84,50;nao-cumulativo;3120,00;completa');
  const [jsonTexto, setJsonTexto] = useState('');
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        if (window.estoqueCredito) {
          const bruto = await window.estoqueCredito.carregarEstado();
          const parsed = estadoSchema.safeParse(bruto);
          if (vivo && parsed.success) setEstado(parsed.data);
        } else {
          const bruto = window.localStorage.getItem(CHAVE_LOCAL);
          const claro = bruto && ehCifrado(bruto)
            ? await decifrarTexto(bruto, 'cofre-estoque-credito-2027') : bruto;
          if (claro) {
            const parsed = estadoSchema.safeParse(JSON.parse(claro));
            if (vivo && parsed.success) setEstado(parsed.data);
          }
        }
      } catch { /* estado ilegível: mantém o exemplo rotulado */ }
      if (vivo) setCarregado(true);
    })();
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    if (!carregado) return;
    const t = setTimeout(() => {
      if (window.estoqueCredito) void window.estoqueCredito.salvarEstado(estado);
      else {
        void cifrarTexto(JSON.stringify(estado), 'cofre-estoque-credito-2027').then((cifrado) => {
          try { window.localStorage.setItem(CHAVE_LOCAL, cifrado); } catch { /* sem espaço */ }
        });
      }
    }, 400);
    return () => clearTimeout(t);
  }, [estado, carregado]);

  const resultado = useMemo(() => calcular(estado), [estado]);
  const listaCenarios = useMemo(() => cenarios(estado), [estado]);
  const dias = diasParaVirada(hojeIso());
  const vencido = parametrosVencidos(estado.parametros, hojeIso());
  const maiorBarra = Math.max(
    resultado.valorEstoqueCentavos, resultado.creditoTotalCentavos,
    resultado.debitoCbsVendaCentavos, 1);
  const feitos = estado.checklist.filter((i) => i.feito).length;

  const mudarParam = (campo: keyof Estado['parametros'], valor: number | string) =>
    setEstado((e) => ({ ...e, parametros: { ...e.parametros, [campo]: valor } }));
  const mudarItem = (indice: number, mudanca: Partial<ItemEstoque>) =>
    setEstado((e) => ({
      ...e, itens: e.itens.map((x, j) => (j === indice ? { ...x, ...mudanca } : x)),
    }));

  const importarCsvAgora = () => {
    const { itens, erros } = importarCsv(csv);
    if (itens.length === 0) {
      setErro(erros.join(' ') || 'Nenhuma linha válida no CSV.'); setMensagem(''); return;
    }
    setEstado((e) => ({ ...e, itens }));
    setErro(erros.join(' '));
    setMensagem(`Itens importados: ${itens.length}.`);
  };

  const baixar = (nome: string, conteudo: string, tipo: string) => {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome; a.click();
    URL.revokeObjectURL(url);
  };

  const importarJsonAgora = () => {
    const parsed = importarJSON(jsonTexto);
    if (!parsed) { setErro('JSON inválido ou fora do formato esperado. Nada foi alterado.'); return; }
    setEstado(parsed); setErro(''); setMensagem('Estado importado do JSON.');
  };

  const adicionarItem = () => setEstado((e) => ({
    ...e,
    itens: [...e.itens, {
      id: `item-${Date.now()}`, sku: '', descricao: 'Novo item', quantidade: 0,
      custoUnitarioCentavos: 0, regime: 'nao-cumulativo' as Regime,
      creditoAcumuladoCentavos: 0, prova: 'ausente' as Prova,
    }],
  }));

  return (
    <main className="pagina" aria-busy={!carregado}>
      <header className="cabecalho">
        <div>
          <h1>Estoque e <span className="destaque">Crédito 2027</span></h1>
          <p>
            Livro-razão do almoxarifado para a virada: inventário de 31/12/2026,
            crédito de PIS/Cofins aproveitável estimado por regime e prova
            documental, e débito de CBS na venda. Tudo local: nenhum dado sai
            desta máquina.
          </p>
        </div>
        <div className="prazo" role="status">
          <strong>{dias >= 0 ? `${dias} dia${dias === 1 ? '' : 's'}` : 'virada feita'}</strong>
          <span>para a CBS substituir PIS/Cofins em 01/01/2027</span>
        </div>
      </header>

      {!carregado ? <EsqueletoCarregando /> : (<>
      <div className={vencido ? 'aviso vencido' : 'aviso'} role="note">
        Estimativa educativa com parâmetros editáveis: não substitui a conferência
        contábil nem a legislação vigente. Fonte: {estado.parametros.fonte} ·
        atualizados em {estado.parametros.atualizadoEm} · validade {estado.parametros.validade}
        {vencido ? ' · PARÂMETROS VENCIDOS: atualize antes de fechar.' : '.'}
      </div>
      {mensagem ? <p className="sucesso" role="status">{mensagem}</p> : null}
      {erro ? <p className="erro" role="alert">{erro}</p> : null}

      <div className="grade">
        <section className="cartao" aria-labelledby="titulo-inventario">
          <h2 id="titulo-inventario">Prateleiras do inventário</h2>
          <div className="campo">
            <label htmlFor="empresa">Empresa</label>
            <input id="empresa" value={estado.empresa} maxLength={120}
              onChange={(e) => setEstado((s) => ({ ...s, empresa: e.target.value }))} />
          </div>
          {estado.itens.length === 0 ? (
            <p className="vazio">Nenhum item na prateleira ainda: adicione itens ou importe o CSV do inventário.</p>
          ) : estado.itens.map((item, i) => (
            <fieldset key={item.id} className="item-estoque">
              <legend>{item.sku || `Item ${i + 1}`} · {formatarReais(resultado.linhas[i].valorEstoqueCentavos)}</legend>
              <div className="dupla">
                <div className="campo">
                  <label htmlFor={`sku-${item.id}`}>SKU</label>
                  <input id={`sku-${item.id}`} value={item.sku} maxLength={60}
                    onChange={(e) => mudarItem(i, { sku: e.target.value })} />
                </div>
                <div className="campo">
                  <label htmlFor={`qtd-${item.id}`}>Quantidade</label>
                  <input id={`qtd-${item.id}`} inputMode="numeric" value={item.quantidade}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isInteger(v) && v >= 0 && v <= 10_000_000) mudarItem(i, { quantidade: v });
                    }} />
                </div>
              </div>
              <div className="campo">
                <label htmlFor={`desc-${item.id}`}>Descrição</label>
                <input id={`desc-${item.id}`} value={item.descricao} maxLength={200}
                  onChange={(e) => mudarItem(i, { descricao: e.target.value })} />
              </div>
              <div className="dupla">
                <CampoReais key={`${item.id}-custoUnitarioCentavos-${item.custoUnitarioCentavos}`} id={`custo-${item.id}`}
                  rotulo="Custo unitário (R$)" centavos={item.custoUnitarioCentavos}
                  aoMudar={(v) => mudarItem(i, { custoUnitarioCentavos: v })} />
                <CampoReais key={`${item.id}-creditoAcumuladoCentavos-${item.creditoAcumuladoCentavos}`} id={`cred-${item.id}`}
                  rotulo="Crédito acumulado (R$)" centavos={item.creditoAcumuladoCentavos}
                  aoMudar={(v) => mudarItem(i, { creditoAcumuladoCentavos: v })} />
              </div>
              <div className="dupla">
                <div className="campo">
                  <label htmlFor={`regime-${item.id}`}>Regime</label>
                  <select id={`regime-${item.id}`} value={item.regime}
                    onChange={(e) => mudarItem(i, { regime: e.target.value as Regime })}>
                    {REGIMES.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                  </select>
                </div>
                <div className="campo">
                  <label htmlFor={`prova-${item.id}`}>Prova documental</label>
                  <select id={`prova-${item.id}`} value={item.prova}
                    onChange={(e) => mudarItem(i, { prova: e.target.value as Prova })}>
                    {PROVAS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                  </select>
                </div>
              </div>
              <p className="linha-credito">
                Crédito estimado do item: <strong>{formatarReais(resultado.linhas[i].creditoTotalCentavos)}</strong>
                {item.prova === 'ausente' ? ' · carimbo vermelho: sem prova, crédito zero na estimativa' : ''}
              </p>
              <div className="acoes nao-imprimir">
                <button type="button" className="secundario"
                  onClick={() => setEstado((e) => ({ ...e, itens: e.itens.filter((_, j) => j !== i) }))}>
                  Retirar da prateleira
                </button>
              </div>
            </fieldset>
          ))}
          <div className="campo" style={{ marginTop: 16 }}>
            <label htmlFor="csv">Importar inventário em CSV (sku;descricao;quantidade;custo;regime;credito;prova)</label>
            <textarea id="csv" rows={4} value={csv} onChange={(e) => setCsv(e.target.value)} />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button" onClick={adicionarItem}>Adicionar item</button>
            <button type="button" onClick={importarCsvAgora}>Importar CSV</button>
            <button type="button" className="secundario"
              onClick={() => { baixar('estoque-credito-2027.csv', exportarCsv(estado), 'text/csv'); setMensagem('Inventário exportado em CSV.'); }}>
              Exportar CSV
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoExemplo()); setMensagem('Exemplo fictício carregado.'); }}>
              Exemplo fictício
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoVazio()); setMensagem('Prateleiras vazias: digite o inventário real.'); }}>
              Começar do zero
            </button>
          </div>
        </section>

        <section className="cartao" aria-labelledby="titulo-fechamento">
          <h2 id="titulo-fechamento">Fechamento da virada</h2>
          <div className={`veredito ${resultado.saldoCentavos >= 0 ? 'positivo' : 'negativo'}`}>
            <span className="rotulo">Saldo estimado · crédito menos débito de CBS</span>
            <p className="grande">{formatarReais(resultado.saldoCentavos)}</p>
            <p>
              Crédito total estimado de {formatarReais(resultado.creditoTotalCentavos)} contra
              débito de CBS de {formatarReais(resultado.debitoCbsVendaCentavos)} na venda do
              estoque com a margem informada. Conferência contábil obrigatória.
            </p>
          </div>
          <div className="barras" aria-label="Comparação do fechamento">
            {([
              ['Valor do estoque', resultado.valorEstoqueCentavos, 'estoque'],
              ['Crédito estimado', resultado.creditoTotalCentavos, 'credito'],
              ['Débito de CBS na venda', resultado.debitoCbsVendaCentavos, 'debito'],
            ] as Array<[string, number, string]>).map(([rotulo, valor, classe]) => (
              <div className="barra-linha" key={rotulo}>
                <span>{rotulo}</span>
                <div className="barra-trilho">
                  <div className={`barra ${classe}`} style={{ width: `${Math.max(0, (valor / maiorBarra) * 100)}%` }} />
                </div>
                <span className="valor">{formatarReais(valor)}</span>
              </div>
            ))}
          </div>
          <div className="kpis">
            <div className="kpi"><span className="rotulo">Itens e unidades</span><div className="valor">{resultado.itens} · {resultado.unidades}</div></div>
            <div className="kpi"><span className="rotulo">Cobertura de prova</span><div className="valor">{formatarBp(resultado.coberturaProvaBp)}</div></div>
            <div className="kpi"><span className="rotulo">Sem prova</span><div className="valor">{resultado.itensSemProva} item(ns)</div></div>
            <div className="kpi"><span className="rotulo">Valor sem prova</span><div className="valor">{formatarReais(resultado.valorSemProvaCentavos)}</div></div>
          </div>
          <h3>Detalhe do crédito</h3>
          <table>
            <tbody>
              <tr><td>Crédito estimado sobre o estoque</td><td className="numero">{formatarReais(resultado.creditoEstoqueCentavos)}</td></tr>
              <tr><td>Crédito acumulado informado</td><td className="numero">{formatarReais(resultado.creditoAcumuladoInformadoCentavos)}</td></tr>
              <tr><td>Crédito acumulado aproveitável</td><td className="numero">{formatarReais(resultado.creditoAcumuladoAproveitavelCentavos)}</td></tr>
              <tr><td>Itens com prova parcial</td><td className="numero">{resultado.itensProvaParcial}</td></tr>
            </tbody>
          </table>
          <p>
            Regra da estimativa: só o regime não cumulativo credita; prova completa
            reconhece 100%, parcial 50% e ausente 0%, antes do aproveitamento informado.
          </p>
          <h3>Cenários</h3>
          <table>
            <thead><tr><th>Cenário</th><th className="numero">Crédito</th><th className="numero">Saldo</th></tr></thead>
            <tbody>
              {listaCenarios.map((c) => (
                <tr key={c.nome}>
                  <td><strong>{c.nome}</strong><br /><small>{c.descricao}</small></td>
                  <td className="numero">{formatarReais(c.resultado.creditoTotalCentavos)}</td>
                  <td className="numero">{formatarReais(c.resultado.saldoCentavos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="acoes nao-imprimir">
            <button type="button" onClick={() => setMostrarRelatorio((v) => !v)}>
              {mostrarRelatorio ? 'Ocultar relatório' : 'Relatório imprimível'}
            </button>
            <button type="button" className="secundario" onClick={() => window.print()}>Imprimir</button>
          </div>
          {mostrarRelatorio
            ? <pre className="relatorio" style={{ marginTop: 16 }}>{relatorioTexto(estado, resultado)}</pre>
            : null}
        </section>

        <section className="cartao" aria-labelledby="titulo-parametros">
          <h2 id="titulo-parametros">Parâmetros com fonte e data</h2>
          <div className="dupla">
            <CampoPercentual key={`cbsBp-${estado.parametros.cbsBp}`} id="cbs" rotulo="CBS" bp={estado.parametros.cbsBp}
              aoMudar={(v) => mudarParam('cbsBp', v)} ajuda="Alíquota-padrão de 10,4% (Resolução do Senado 61/2026)." />
            <CampoPercentual key={`aproveitamentoBp-${estado.parametros.aproveitamentoBp}`} id="aproveitamento"
              rotulo="Aproveitamento do crédito" bp={estado.parametros.aproveitamentoBp}
              aoMudar={(v) => mudarParam('aproveitamentoBp', v)} />
          </div>
          <div className="dupla">
            <CampoPercentual key={`pisBp-${estado.parametros.pisBp}`} id="pis" rotulo="PIS não cumulativo" bp={estado.parametros.pisBp}
              aoMudar={(v) => mudarParam('pisBp', v)} />
            <CampoPercentual key={`cofinsBp-${estado.parametros.cofinsBp}`} id="cofins" rotulo="Cofins não cumulativa" bp={estado.parametros.cofinsBp}
              aoMudar={(v) => mudarParam('cofinsBp', v)} />
          </div>
          <CampoPercentual key={`margemVendaBp-${estado.parametros.margemVendaBp}`} id="margem" rotulo="Margem de venda do estoque"
            bp={estado.parametros.margemVendaBp} aoMudar={(v) => mudarParam('margemVendaBp', v)}
            ajuda="Usada só para estimar o débito de CBS na venda do estoque." />
          <div className="campo">
            <label htmlFor="fonte">Fonte dos parâmetros</label>
            <textarea id="fonte" rows={3} value={estado.parametros.fonte} maxLength={400}
              onChange={(e) => mudarParam('fonte', e.target.value)} />
          </div>
          <div className="dupla">
            <div className="campo">
              <label htmlFor="atualizado">Atualizados em</label>
              <input id="atualizado" type="date" value={estado.parametros.atualizadoEm}
                onChange={(e) => mudarParam('atualizadoEm', e.target.value)} />
            </div>
            <div className="campo">
              <label htmlFor="validade">Validade</label>
              <input id="validade" type="date" value={estado.parametros.validade}
                onChange={(e) => mudarParam('validade', e.target.value)} />
            </div>
          </div>

          <h3>Prova documental ({feitos}/{estado.checklist.length})</h3>
          <ul className="checklist">
            {estado.checklist.map((item, i) => (
              <li key={item.id}>
                <input type="checkbox" checked={item.feito} aria-label={`Marcar: ${item.descricao}`}
                  onChange={(e) => setEstado((s) => ({
                    ...s, checklist: s.checklist.map((x, j) => (j === i ? { ...x, feito: e.target.checked } : x)),
                  }))} />
                <div>
                  <span className={item.feito ? 'feito' : ''}>{item.descricao}</span>
                  <input type="text" placeholder="Responsável" aria-label={`Responsável: ${item.descricao}`}
                    value={item.responsavel} maxLength={80}
                    onChange={(e) => setEstado((s) => ({
                      ...s, checklist: s.checklist.map((x, j) => (j === i ? { ...x, responsavel: e.target.value } : x)),
                    }))} />
                </div>
              </li>
            ))}
          </ul>

          <h3>Exportar e importar (JSON)</h3>
          <div className="campo">
            <label htmlFor="json">Estado em JSON</label>
            <textarea id="json" rows={4} value={jsonTexto} onChange={(e) => setJsonTexto(e.target.value)}
              placeholder="Cole aqui um estado exportado para importar" />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button"
              onClick={() => {
                baixar('estoque-credito-2027-estado.json', JSON.stringify(estado, null, 2), 'application/json');
                setMensagem('Estado exportado em JSON (nada saiu da máquina além do arquivo que você salvou).');
              }}>
              Exportar JSON
            </button>
            <button type="button" className="secundario" onClick={importarJsonAgora}>Importar JSON</button>
          </div>
        </section>
      </div>
      </>)}

      <footer className="rodape">
        <p>
          Estoque e Crédito 2027: aplicativo desktop local e gratuito, com demo web
          do mesmo núcleo. Não acessa sistema fiscal algum, não transmite SPED e não
          envia dado: o fechamento e a conferência são seus, com o contador. Código
          aberto (MIT).
        </p>
      </footer>
    </main>
  );
}
