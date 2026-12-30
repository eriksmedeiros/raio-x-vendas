import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { Armazenamento } from './portas.js';

export class ArmazenamentoLocal extends Armazenamento {
  constructor(private readonly pasta: string) {
    super();
  }

  caminho(id: string): string {
    return join(this.pasta, `${id}.csv`);
  }

  async remover(id: string): Promise<void> {
    await rm(this.caminho(id), { force: true });
  }
}
