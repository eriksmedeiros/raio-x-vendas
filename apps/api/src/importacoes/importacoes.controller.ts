import {
  BadRequestException,
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { parse } from 'node:path';
import { EnvioService } from './envio.service.js';
import { ErrosEnvioFilter } from './erros-envio.filter.js';
import { normalizarNome } from './normalizar-nome.js';

@Controller('importacoes')
@UseFilters(ErrosEnvioFilter)
export class ImportacoesController {
  constructor(private readonly envio: EnvioService) {}

  @Post()
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('arquivo'))
  async enviar(@UploadedFile() arquivo?: Express.Multer.File) {
    if (!arquivo) {
      throw new BadRequestException('Escolha um arquivo CSV antes de enviar.');
    }
    const { id, nomeArquivo, status, criadaEm } = await this.envio.enviar({
      id: parse(arquivo.filename).name,
      nomeArquivo: normalizarNome(arquivo.originalname),
    });
    return { id, nomeArquivo, status, criadaEm };
  }
}
