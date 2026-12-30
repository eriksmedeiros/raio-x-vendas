import type { Importacao } from '@raio-x/shared';
import { Injectable, Logger } from '@nestjs/common';
import {
  Armazenamento,
  FilaImportacoes,
  FilaIndisponivelError,
  RepositorioImportacoes,
  type NovaImportacao,
} from './portas.js';
import { validarCabecalho } from './validar-cabecalho.js';

@Injectable()
export class EnvioService {
  private readonly logger = new Logger(EnvioService.name);

  constructor(
    private readonly repositorio: RepositorioImportacoes,
    private readonly fila: FilaImportacoes,
    private readonly armazenamento: Armazenamento,
  ) {}

  async enviar(nova: NovaImportacao): Promise<Importacao> {
    try {
      await validarCabecalho(this.armazenamento.caminho(nova.id));
      const importacao = await this.repositorio.criar(nova);
      await this.publicar(nova.id);
      return importacao;
    } catch (erro) {
      await this.removerArquivo(nova.id);
      throw erro;
    }
  }

  private async publicar(id: string): Promise<void> {
    try {
      await this.fila.publicar(id);
    } catch (erro) {
      this.logger.error(`Fila indisponível para a importação ${id}`, erro);
      await this.marcarFalha(id);
      throw new FilaIndisponivelError();
    }
  }

  private async marcarFalha(id: string): Promise<void> {
    try {
      await this.repositorio.marcarFalha(
        id,
        'Não foi possível iniciar a importação.',
      );
    } catch (erro) {
      this.logger.error(`Importação ${id} ficou presa em na_fila`, erro);
    }
  }

  private async removerArquivo(id: string): Promise<void> {
    try {
      await this.armazenamento.remover(id);
    } catch (erro) {
      this.logger.error(`Arquivo da importação ${id} não foi apagado`, erro);
    }
  }
}
