import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ArquivoInvalidoError, validarCabecalho } from './validar-cabecalho.js';

const CABECALHO = 'data,pedido,produto,quantidade,valor_unitario';
const LINHA = '2026-01-05,1001,Caneca,2,35.90';

describe('validarCabecalho', () => {
  let pasta: string;

  beforeEach(async () => {
    pasta = await mkdtemp(join(tmpdir(), 'raiox-'));
  });

  afterEach(() => rm(pasta, { recursive: true }));

  async function validar(conteudo: string | Buffer) {
    const caminho = join(pasta, 'vendas.csv');
    await writeFile(caminho, conteudo);
    return validarCabecalho(caminho);
  }

  it.each([
    ['cabeçalho exato com uma linha', `${CABECALHO}\n${LINHA}`],
    ['BOM no começo', `\uFEFF${CABECALHO}\n${LINHA}\n`],
    [
      'espaços em volta dos nomes',
      ` data , pedido,produto ,quantidade, valor_unitario \n${LINHA}\n`,
    ],
    ['quebra de linha do Windows', `${CABECALHO}\r\n${LINHA}\r\n`],
    [
      'nomes entre aspas',
      `"data","pedido","produto","quantidade","valor_unitario"\n${LINHA}\n`,
    ],
    [
      'BOM, aspas e quebra de linha do Windows juntos',
      `\uFEFF"data","pedido","produto","quantidade","valor_unitario"\r\n${LINHA}\r\n`,
    ],
    [
      'arquivo bem maior que o trecho lido',
      `${CABECALHO}\n${`${LINHA}\n`.repeat(10_000)}`,
    ],
  ])('aceita %s', async (_caso, conteudo) => {
    await expect(validar(conteudo)).resolves.toBeUndefined();
  });

  it.each([
    ['arquivo vazio', ''],
    ['só o cabeçalho', CABECALHO],
    ['cabeçalho seguido de linhas em branco', `${CABECALHO}\r\n\r\n  \r\n`],
    [
      'colunas em outra ordem',
      `pedido,data,produto,quantidade,valor_unitario\n${LINHA}`,
    ],
    ['coluna faltando', `data,pedido,produto,quantidade\n${LINHA}`],
    ['coluna sobrando', `${CABECALHO},desconto\n${LINHA}`],
    [
      'ponto e vírgula',
      'data;pedido;produto;quantidade;valor_unitario\n2026-01-05;1001;Caneca;2;35,90',
    ],
    [
      'XLSX renomeado para .csv',
      Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x0a, 0xff, 0xfe, 0x00]),
    ],
  ])('recusa %s', async (_caso, conteudo) => {
    await expect(validar(conteudo)).rejects.toBeInstanceOf(
      ArquivoInvalidoError,
    );
  });

  it('explica o cabeçalho esperado e o uso da vírgula', async () => {
    const erro = await validar('a;b\n1;2').catch((e: Error) => e);

    expect(erro).toHaveProperty(
      'message',
      expect.stringContaining('data,pedido,produto,quantidade,valor_unitario'),
    );
    expect(erro).toHaveProperty('message', expect.stringContaining('vírgula'));
  });
});
