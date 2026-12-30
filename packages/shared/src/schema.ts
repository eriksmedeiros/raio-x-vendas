import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const statusImportacao = pgEnum('status_importacao', [
  'na_fila',
  'processando',
  'concluida',
  'falhou',
]);

export type StatusImportacao = (typeof statusImportacao.enumValues)[number];

export const importacoes = pgTable('importacoes', {
  id: uuid('id').primaryKey(),
  nomeArquivo: text('nome_arquivo').notNull(),
  status: statusImportacao('status').notNull(),
  motivoFalha: text('motivo_falha'),
  criadaEm: timestamp('criada_em', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Importacao = typeof importacoes.$inferSelect;
