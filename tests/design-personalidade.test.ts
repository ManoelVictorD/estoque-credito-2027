import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão de personalidade (AUD-01): livro-razão de almoxarifado,
// fundo #eef0e6, verde garrafa #1f4d3a, mostarda #c98a12, vermelho
// carimbo #9c2b1e, grade de prateleira; nunca Armadaine, nunca o modelo.
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: livro-razão de almoxarifado', () => {
  it('tokens garrafa, mostarda, carimbo e fundo presentes', () => {
    expect(css).toContain('--fundo: #eef0e6');
    expect(css).toContain('--garrafa: #1f4d3a');
    expect(css).toContain('--mostarda: #c98a12');
    expect(css).toContain('--carimbo: #9c2b1e');
    expect(css).toContain('repeating-linear-gradient');
    expect(css).toContain('.item-estoque');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    expect(baixo).not.toContain('#0a1628');
    expect(baixo).not.toContain('#00d4b8');
    expect(baixo).not.toContain('#ffb020');
    expect(baixo).not.toContain('#3a123d');
    expect(baixo).not.toContain('#c2511f');
    expect(baixo).not.toContain('#fbf5ea');
  });
});
