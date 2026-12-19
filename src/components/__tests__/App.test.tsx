import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App Estoque e Crédito 2027', () => {
  it('mostra título, virada e exemplo fictício rotulado', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Estoque e');
    expect(screen.getByText(/CBS substituir PIS\/Cofins/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    expect(screen.getByLabelText('Empresa')).toHaveValue('Distribuidora exemplo (fictícia)');
    expect(screen.getByText(/conferência contábil/)).toBeInTheDocument();
  });
  it('mostra fechamento, cenários e prova documental', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Fechamento da virada')).toBeInTheDocument());
    expect(screen.getByText('Conservador')).toBeInTheDocument();
    expect(screen.getByText('Prova completa')).toBeInTheDocument();
    expect(screen.getByText(/Prova documental \(0\/8\)/)).toBeInTheDocument();
    expect(screen.getByText(/carimbo vermelho/)).toBeInTheDocument();
  });
  it('começar do zero mostra estado vazio', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Começar do zero')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Começar do zero'));
    expect(screen.getByText(/Nenhum item na prateleira/)).toBeInTheDocument();
    expect(screen.getByText(/Prateleiras vazias/)).toBeInTheDocument();
  });
  it('adicionar e retirar item da prateleira', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Adicionar item')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Adicionar item'));
    expect(screen.getAllByText('Retirar da prateleira')).toHaveLength(6);
    fireEvent.click(screen.getAllByText('Retirar da prateleira')[5]);
    expect(screen.getAllByText('Retirar da prateleira')).toHaveLength(5);
  });
  it('importar CSV inválido mostra erro sem apagar itens', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/Importar inventário em CSV/)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Importar inventário em CSV/), {
      target: { value: 'lixo;sem;formato' },
    });
    fireEvent.click(screen.getByText('Importar CSV'));
    expect(screen.getByRole('alert')).toHaveTextContent('formato esperado');
    expect(screen.getAllByText('Retirar da prateleira')).toHaveLength(5);
  });
  it('importar CSV válido substitui o inventário', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/Importar inventário em CSV/)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Importar inventário em CSV/), {
      target: { value: 'A1;Parafuso;10;12,34;nao-cumulativo;100,00;completa' },
    });
    fireEvent.click(screen.getByText('Importar CSV'));
    expect(screen.getByText('Itens importados: 1.')).toBeInTheDocument();
    expect(screen.getAllByText('Retirar da prateleira')).toHaveLength(1);
  });
  it('relatório imprimível abre com a regra aplicada', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Relatório imprimível')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Relatório imprimível'));
    expect(screen.getByText(/ESTOQUE E CRÉDITO 2027/)).toBeInTheDocument();
    expect(screen.getByText(/só regime não cumulativo credita/)).toBeInTheDocument();
  });
  it('JSON inválido é recusado com erro', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Estado em JSON')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Estado em JSON'), { target: { value: '{"x":1}' } });
    fireEvent.click(screen.getByText('Importar JSON'));
    expect(screen.getByRole('alert')).toHaveTextContent('JSON inválido');
  });
  it('marcar checklist atualiza o contador', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/Prova documental \(0\/8\)/)).toBeInTheDocument());
    const caixas = screen.getAllByRole('checkbox');
    fireEvent.click(caixas[0]);
    expect(screen.getByText(/Prova documental \(1\/8\)/)).toBeInTheDocument();
  });
  it('editar empresa e quantidade recalcula', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Empresa'), { target: { value: 'Minha empresa' } });
    expect(screen.getByLabelText('Empresa')).toHaveValue('Minha empresa');
    const quantidades = screen.getAllByLabelText('Quantidade');
    fireEvent.change(quantidades[0], { target: { value: '500' } });
    expect(quantidades[0]).toHaveValue('500');
  });
});

describe('App: fluxos completos', () => {
  it('exportar JSON e CSV baixa arquivo e avisa', async () => {
    const criar = vi.fn(() => 'blob:teste');
    const revogar = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { value: criar, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revogar, configurable: true });
    const clique = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<App />);
    await waitFor(() => expect(screen.getByText('Exportar JSON')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Exportar JSON'));
    expect(screen.getByText(/Estado exportado em JSON/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Exportar CSV'));
    expect(screen.getByText('Inventário exportado em CSV.')).toBeInTheDocument();
    expect(clique).toHaveBeenCalledTimes(2);
    clique.mockRestore();
  });
  it('importar JSON válido substitui o estado', async () => {
    const { estadoExemplo } = await import('../../lib/core');
    const estado = { ...estadoExemplo(), empresa: 'Empresa importada' };
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Estado em JSON')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Estado em JSON'), {
      target: { value: JSON.stringify(estado) },
    });
    fireEvent.click(screen.getByText('Importar JSON'));
    expect(screen.getByText('Estado importado do JSON.')).toBeInTheDocument();
    expect(screen.getByLabelText('Empresa')).toHaveValue('Empresa importada');
  });
  it('exemplo fictício recarrega após começar do zero', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Começar do zero')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Começar do zero'));
    fireEvent.click(screen.getByText('Exemplo fictício'));
    expect(screen.getByText('Exemplo fictício carregado.')).toBeInTheDocument();
    expect(screen.getAllByText('Retirar da prateleira')).toHaveLength(5);
  });
  it('editar regime, prova, sku e descrição recalcula', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByLabelText('Regime')).toHaveLength(5));
    fireEvent.change(screen.getAllByLabelText('Regime')[0], { target: { value: 'cumulativo' } });
    fireEvent.change(screen.getAllByLabelText('Prova documental')[3], { target: { value: 'completa' } });
    fireEvent.change(screen.getAllByLabelText('SKU')[0], { target: { value: 'NOVO-1' } });
    fireEvent.change(screen.getAllByLabelText('Descrição')[0], { target: { value: 'Item novo' } });
    expect(screen.getAllByLabelText('SKU')[0]).toHaveValue('NOVO-1');
    expect(screen.queryByText(/carimbo vermelho/)).not.toBeInTheDocument();
  });
  it('campo em reais válido aplica e inválido reverte', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByLabelText('Custo unitário (R$)')).toHaveLength(5));
    const custo = screen.getAllByLabelText('Custo unitário (R$)')[0];
    fireEvent.change(custo, { target: { value: '100,00' } });
    fireEvent.blur(custo);
    const custo2 = screen.getAllByLabelText('Custo unitário (R$)')[0];
    fireEvent.change(custo2, { target: { value: 'lixo' } });
    fireEvent.blur(custo2);
    expect(screen.getAllByLabelText('Custo unitário (R$)')[0]).toHaveValue('100,00');
  });
  it('percentual válido aplica e inválido reverte; fonte e datas editam', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('CBS (%)')).toBeInTheDocument());
    const cbs = screen.getByLabelText('CBS (%)');
    fireEvent.change(cbs, { target: { value: '9,50' } });
    fireEvent.blur(cbs);
    const cbs2 = screen.getByLabelText('CBS (%)');
    fireEvent.change(cbs2, { target: { value: '999' } });
    fireEvent.blur(cbs2);
    expect(screen.getByLabelText('CBS (%)')).toHaveValue('9,50');
    fireEvent.change(screen.getByLabelText('Fonte dos parâmetros'), { target: { value: 'Fonte nova' } });
    fireEvent.change(screen.getByLabelText('Atualizados em'), { target: { value: '2026-12-20' } });
    fireEvent.change(screen.getByLabelText('Validade'), { target: { value: '2026-01-01' } });
    expect(screen.getByText(/PARÂMETROS VENCIDOS/)).toBeInTheDocument();
  });
  it('responsável do checklist e botão imprimir', async () => {
    const imprimir = vi.fn();
    Object.defineProperty(window, 'print', { value: imprimir, configurable: true });
    render(<App />);
    await waitFor(() => expect(screen.getByText('Imprimir')).toBeInTheDocument());
    const responsaveis = screen.getAllByPlaceholderText('Responsável');
    fireEvent.change(responsaveis[0], { target: { value: 'Maria' } });
    expect(responsaveis[0]).toHaveValue('Maria');
    fireEvent.click(screen.getByText('Imprimir'));
    expect(imprimir).toHaveBeenCalled();
    fireEvent.click(screen.getByText('Relatório imprimível'));
    fireEvent.click(screen.getByText('Ocultar relatório'));
    expect(screen.queryByText(/ESTOQUE E CRÉDITO 2027: relatório/)).not.toBeInTheDocument();
  });
});

describe('App: estado carregando (A95/F75)', () => {
  it('mostra skeleton carregando com aria-busy enquanto o estado salvo não chega, depois revela o inventário', async () => {
    const { estadoExemplo } = await import('../../lib/core');
    let resolver: (valor: unknown) => void = () => {};
    const pendente = new Promise<unknown>((res) => { resolver = res; });
    window.estoqueCredito = {
      carregarEstado: () => pendente,
      salvarEstado: async () => true,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    try {
      const { container } = render(<App />);
      // loading state: skeleton visível, status anunciado, grade oculta
      expect(screen.getByRole('status', { name: /Carregando o inventário salvo/ })).toBeInTheDocument();
      expect(screen.getByText(/Carregando o inventário salvo/)).toBeInTheDocument();
      expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
      expect(container.querySelectorAll('.esqueleto-cartao')).toHaveLength(3);
      expect(screen.queryByLabelText('Empresa')).not.toBeInTheDocument();
      resolver({ ...estadoExemplo(), empresa: 'Empresa do disco' });
      await waitFor(() => expect(screen.getByLabelText('Empresa')).toHaveValue('Empresa do disco'));
      expect(screen.queryByText(/Carregando o inventário salvo/)).not.toBeInTheDocument();
      expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'false');
    } finally {
      delete window.estoqueCredito;
    }
  });
});
