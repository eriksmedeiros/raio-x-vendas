import {
  BadRequestException,
  Catch,
  type ArgumentsHost,
  PayloadTooLargeException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { FilaIndisponivelError } from './portas.js';
import { ArquivoInvalidoError } from './validar-cabecalho.js';

@Catch(ArquivoInvalidoError, FilaIndisponivelError, PayloadTooLargeException)
export class ErrosEnvioFilter extends BaseExceptionFilter {
  catch(erro: Error, host: ArgumentsHost) {
    super.catch(paraHttp(erro), host);
  }
}

function paraHttp(erro: Error) {
  if (erro instanceof ArquivoInvalidoError) {
    return new BadRequestException(erro.message);
  }
  if (erro instanceof FilaIndisponivelError) {
    return new ServiceUnavailableException(erro.message);
  }
  return new PayloadTooLargeException(
    'O arquivo passa de 20 MB. Divida a planilha em arquivos menores e envie um de cada vez.',
  );
}
