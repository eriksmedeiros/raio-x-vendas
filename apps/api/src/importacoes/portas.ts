import type { Importacao } from '@raio-x/shared';

export type NovaImportacao = Pick<Importacao, 'id' | 'nomeArquivo'>;

export abstract class RepositorioImportacoes {
  abstract criar(nova: NovaImportacao): Promise<Importacao>;
  abstract marcarFalha(id: string, motivo: string): Promise<void>;
}

export abstract class FilaImportacoes {
  abstract publicar(id: string): Promise<void>;
}

export abstract class Armazenamento {
  abstract caminho(id: string): string;
  abstract remover(id: string): Promise<void>;
}

export class FilaIndisponivelError extends Error {
  constructor() {
    super(
      'Não foi possível iniciar a importação. Tente enviar de novo em instantes.',
    );
  }
}
