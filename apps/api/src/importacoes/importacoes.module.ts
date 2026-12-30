import { FILA_IMPORTACOES } from '@raio-x/shared';
import { Logger, Module } from '@nestjs/common';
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

const LIMITE_BYTES = 20 * 1024 * 1024;
const { DATABASE_URL, REDIS_URL, UPLOADS_DIR = '../../uploads' } = process.env;

const logger = new Logger('Importacoes');

@Module({
  imports: [
    MulterModule.register({
      limits: { fileSize: LIMITE_BYTES },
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
      useFactory: () => {
        const pool = new pg.Pool({ connectionString: DATABASE_URL });
        // Sem ouvinte, a queda de uma conexão ociosa derruba a API
        pool.on('error', (erro) => logger.error('Postgres', erro.message));
        return new RepositorioPostgres(drizzle(pool));
      },
    },
    {
      provide: FilaImportacoes,
      useFactory: () => {
        const fila = new Queue(FILA_IMPORTACOES, {
          connection: { url: REDIS_URL, enableOfflineQueue: false },
        });
        fila.on('error', (erro) => logger.error('Redis', erro.message));
        return new FilaBullmq(fila);
      },
    },
  ],
})
export class ImportacoesModule {}
