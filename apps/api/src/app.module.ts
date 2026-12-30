import { Module } from '@nestjs/common';
import { ImportacoesModule } from './importacoes/importacoes.module.js';

@Module({ imports: [ImportacoesModule] })
export class AppModule {}
