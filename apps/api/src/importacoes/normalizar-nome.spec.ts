import { normalizarNome } from './normalizar-nome.js';

describe('normalizarNome', () => {
  it('recupera acentos de um nome UTF-8 lido como latin1', () => {
    expect(normalizarNome('marÃ§o.csv')).toBe('março.csv');
  });
});
