import {
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { parse } from 'node:path';
import { EnvioService } from './envio.service.js';
import { normalizarNome } from './normalizar-nome.js';

@Controller('importacoes')
export class ImportacoesController {
  constructor(private readonly envio: EnvioService) {}

  @Post()
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('arquivo'))
  async enviar(@UploadedFile() arquivo: Express.Multer.File) {
    const { id, nomeArquivo, status, criadaEm } = await this.envio.enviar({
      id: parse(arquivo.filename).name,
      nomeArquivo: normalizarNome(arquivo.originalname),
    });
    return { id, nomeArquivo, status, criadaEm };
  }
}
