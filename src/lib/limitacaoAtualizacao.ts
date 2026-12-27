// Limitacao adaptativa no cliente de atualizacao (baseline A183,
// ESP-10; Google SRE Book, Handling Overload, Per-Customer Limits).
//
// A unica chamada de rede do app empacotado e a checagem de Release no
// GitHub pelo electron-updater, servico com cota e recusa por
// sobrecarga. O cliente conta checagens tentadas e aceitas numa janela
// declarada de 6 horas (a checagem acontece na abertura) e recusa
// localmente, sem chegar a rede, quando as recusas sobem:
// probabilidade de aceitar igual a
// max(0, (aceitos - K x recusados) / (tentados + 1)), com K igual a 2.
// Recusar a checagem nao perde nada: o fechamento e local e a proxima
// abertura tenta de novo.
export interface OpcoesChecagem {
  janelaMs?: number;
  k?: number;
  agora?: () => number;
  sorteio?: () => number;
}

export class LimitacaoChecagemAtualizacao {
  private tentados = 0;
  private aceitos = 0;
  private inicioJanela: number;
  private readonly janelaMs: number;
  private readonly k: number;
  private readonly agora: () => number;
  private readonly sorteio: () => number;

  constructor(opcoes: OpcoesChecagem = {}) {
    this.janelaMs = opcoes.janelaMs ?? 6 * 60 * 60 * 1000;
    this.k = opcoes.k ?? 2;
    this.agora = opcoes.agora ?? (() => Date.now());
    this.sorteio = opcoes.sorteio ?? (() => Math.random());
    this.inicioJanela = this.agora();
  }

  private rolarJanela(): void {
    const t = this.agora();
    if (t - this.inicioJanela >= this.janelaMs) {
      this.tentados = 0;
      this.aceitos = 0;
      this.inicioJanela = t;
    }
  }

  probabilidadeAceitar(): number {
    this.rolarJanela();
    if (this.tentados === 0) return 1;
    const recusados = this.tentados - this.aceitos;
    const p = (this.aceitos - this.k * recusados) / (this.tentados + 1);
    return Math.min(1, Math.max(0, p));
  }

  permitirChecagem(): boolean {
    const p = this.probabilidadeAceitar();
    this.tentados += 1;
    return this.sorteio() < p;
  }

  registrarAceito(): void {
    this.rolarJanela();
    this.aceitos += 1;
  }

  registrarRecusado(): void {
    this.rolarJanela();
  }
}
