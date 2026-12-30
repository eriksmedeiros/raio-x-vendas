import { open } from 'node:fs/promises';

const COLUNAS = ['data', 'pedido', 'produto', 'quantidade', 'valor_unitario'];
const BYTES_LIDOS = 64 * 1024;

export class ArquivoInvalidoError extends Error {
  constructor(problema: string) {
    super(
      [
        `${problema} A primeira linha deve ser:`,
        COLUNAS.join(','),
        'Use vírgula entre as colunas. O Excel em português costuma salvar com ponto e vírgula.',
      ].join('\n'),
    );
  }
}

export async function validarCabecalho(caminho: string): Promise<void> {
  const [cabecalho, ...linhas] = (await lerComeco(caminho)).split('\n');

  if (!temColunasEsperadas(cabecalho)) {
    throw new ArquivoInvalidoError('O arquivo não tem as colunas esperadas.');
  }
  if (!linhas.some((linha) => linha.trim())) {
    throw new ArquivoInvalidoError('O arquivo não tem nenhuma venda.');
  }
}

async function lerComeco(caminho: string): Promise<string> {
  const arquivo = await open(caminho);
  try {
    const { buffer, bytesRead } = await arquivo.read(
      Buffer.alloc(BYTES_LIDOS),
      0,
      BYTES_LIDOS,
      0,
    );
    return buffer.toString('utf8', 0, bytesRead);
  } finally {
    await arquivo.close();
  }
}

function temColunasEsperadas(cabecalho: string): boolean {
  // trim() também remove o BOM
  const nomes = cabecalho.split(',').map((nome) =>
    nome
      .trim()
      .replace(/^"(.*)"$/, '$1')
      .trim(),
  );

  return (
    nomes.length === COLUNAS.length &&
    nomes.every((nome, i) => nome === COLUNAS[i])
  );
}
