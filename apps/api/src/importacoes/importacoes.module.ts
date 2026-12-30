import { FILA_IMPORTACOES } from '@raio-x/shared';
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { Queue } from 'bullmq';
import { drizzle } from 'drizzle-orm/node-postgres';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { ArmazenamentoLocal } from './armazenamento.js';
import { EnvioService } from './envio.service.js';
import { FilaBullmq } from './fila.js';
import { ImportacoesController } from './importacoes.controller.js';
import {
  Armazenamento,
  FilaImportacoes,
  RepositorioImportacoes,
} from './portas.js';
import { RepositorioPostgres } from './repositorio.js';

const { DATABASE_URL, REDIS_URL, UPLOADS_DIR = '../../uploads' } = process.env;

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: UPLOADS_DIR,
        filename: (_req, _arquivo, pronto) =>
          pronto(null, `${randomUUID()}.csv`),
      }),
    }),
  ],
  controllers: [ImportacoesController],
  providers: [
    EnvioService,
    {
      provide: Armazenamento,
      useFactory: () => new ArmazenamentoLocal(UPLOADS_DIR),
    },
    {
      provide: RepositorioImportacoes,
      useFactory: () =>
        new RepositorioPostgres(
          drizzle(new pg.Pool({ connectionString: DATABASE_URL })),
        ),
    },
    {
      provide: FilaImportacoes,
      useFactory: () =>
        new FilaBullmq(
          new Queue(FILA_IMPORTACOES, {
            connection: { url: REDIS_URL, enableOfflineQueue: false },
          }),
        ),
    },
  ],
})
export class ImportacoesModule {}
