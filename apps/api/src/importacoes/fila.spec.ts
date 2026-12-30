import type { JobsOptions } from 'bullmq';
import { FilaBullmq } from './fila.js';

describe('FilaBullmq', () => {
  it('cria um job só com o id da importação e o usa como jobId', async () => {
    const jobs: { dados: unknown; opcoes?: JobsOptions }[] = [];
    const fila = new FilaBullmq({
      add: async (_nome, dados, opcoes) => {
        jobs.push({ dados, opcoes });
        return {} as never;
      },
    });

    await fila.publicar('id-1');

    expect(jobs).toEqual([
      { dados: { importacaoId: 'id-1' }, opcoes: { jobId: 'id-1' } },
    ]);
  });

  it('desiste depois de 3 segundos se a fila não responder', async () => {
    vi.useFakeTimers();
    const fila = new FilaBullmq({ add: () => new Promise(() => {}) });
    let erro: unknown;

    void fila.publicar('id-1').catch((e: unknown) => (erro = e));
    await vi.advanceTimersByTimeAsync(2999);
    expect(erro).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    vi.useRealTimers();

    expect(erro).toBeInstanceOf(Error);
  });
});
