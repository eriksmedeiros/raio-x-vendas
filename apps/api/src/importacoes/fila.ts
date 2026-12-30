import type { JobImportacao } from '@raio-x/shared';
import type { Queue } from 'bullmq';
import { FilaImportacoes } from './portas.js';

const LIMITE_MS = 3000;

export class FilaBullmq extends FilaImportacoes {
  constructor(private readonly fila: Pick<Queue<JobImportacao>, 'add'>) {
    super();
  }

  async publicar(id: string): Promise<void> {
    let limite: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        this.fila.add('importar', { importacaoId: id }, { jobId: id }),
        new Promise((_, rejeitar) => {
          limite = setTimeout(
            () => rejeitar(new Error('A fila não respondeu a tempo')),
            LIMITE_MS,
          );
        }),
      ]);
    } finally {
      clearTimeout(limite);
    }
  }
}
