import { importacoes, type Importacao } from '@raio-x/shared';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { RepositorioImportacoes, type NovaImportacao } from './portas.js';

export class RepositorioPostgres extends RepositorioImportacoes {
  constructor(private readonly banco: NodePgDatabase) {
    super();
  }

  async criar({ id, nomeArquivo }: NovaImportacao): Promise<Importacao> {
    const [importacao] = await this.banco
      .insert(importacoes)
      .values({ id, nomeArquivo, status: 'na_fila' })
      .returning();
    return importacao;
  }

  async marcarFalha(id: string, motivo: string): Promise<void> {
    await this.banco
      .update(importacoes)
      .set({ status: 'falhou', motivoFalha: motivo })
      .where(eq(importacoes.id, id));
  }
}
