import type { Importacao } from '@raio-x/shared';
import { Logger } from '@nestjs/common';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ArmazenamentoLocal } from './armazenamento.js';
import { EnvioService } from './envio.service.js';
import {
  FilaImportacoes,
  FilaIndisponivelError,
  RepositorioImportacoes,
  type NovaImportacao,
} from './portas.js';
import { ArquivoInvalidoError } from './validar-cabecalho.js';

const CSV_VALIDO =
  'data,pedido,produto,quantidade,valor_unitario\n2026-01-05,1001,Caneca,2,35.90\n';
const NOVA = { id: 'id-1', nomeArquivo: 'março.csv' };

class RepositorioFalso extends RepositorioImportacoes {
  erroAoCriar?: Error;
  erroAoMarcarFalha?: Error;
  motivoDaFalha?: string;

  constructor(private readonly eventos: string[]) {
    super();
  }

  async criar(nova: NovaImportacao): Promise<Importacao> {
    if (this.erroAoCriar) throw this.erroAoCriar;
    this.eventos.push(`gravou ${nova.id} ${nova.nomeArquivo}`);
    return {
      ...nova,
      status: 'na_fila',
      motivoFalha: null,
      criadaEm: new Date('2026-12-28T12:00:00Z'),
    };
  }

  async marcarFalha(id: string, motivo: string): Promise<void> {
    if (this.erroAoMarcarFalha) throw this.erroAoMarcarFalha;
    this.eventos.push(`marcou falha ${id}`);
    this.motivoDaFalha = motivo;
  }
}

class FilaFalsa extends FilaImportacoes {
  erroAoPublicar?: Error;

  constructor(private readonly eventos: string[]) {
    super();
  }

  async publicar(id: string): Promise<void> {
    if (this.erroAoPublicar) throw this.erroAoPublicar;
    this.eventos.push(`publicou ${id}`);
  }
}

describe('EnvioService', () => {
  beforeAll(() => Logger.overrideLogger(false));

  let pasta: string;
  let eventos: string[];
  let repositorio: RepositorioFalso;
  let fila: FilaFalsa;
  let armazenamento: ArmazenamentoLocal;
  let service: EnvioService;

  beforeEach(async () => {
    pasta = await mkdtemp(join(tmpdir(), 'raiox-'));
    eventos = [];
    armazenamento = new ArmazenamentoLocal(pasta);
    repositorio = new RepositorioFalso(eventos);
    fila = new FilaFalsa(eventos);
    service = new EnvioService(repositorio, fila, armazenamento);
  });

  afterEach(() => rm(pasta, { recursive: true }));

  const salvar = (conteudo: string) =>
    writeFile(armazenamento.caminho(NOVA.id), conteudo);
  const arquivoExiste = () => existsSync(armazenamento.caminho(NOVA.id));

  it('grava a importação antes de publicar o job', async () => {
    await salvar(CSV_VALIDO);

    await service.enviar(NOVA);

    expect(eventos).toEqual(['gravou id-1 março.csv', 'publicou id-1']);
  });

  it('devolve a importação na fila e mantém o arquivo para o worker', async () => {
    await salvar(CSV_VALIDO);

    const importacao = await service.enviar(NOVA);

    expect(importacao).toMatchObject({ ...NOVA, status: 'na_fila' });
    expect(arquivoExiste()).toBe(true);
  });

  it('recusa arquivo inválido sem gravar nem publicar, e o apaga', async () => {
    await salvar('a;b\n1;2');

    await expect(service.enviar(NOVA)).rejects.toBeInstanceOf(
      ArquivoInvalidoError,
    );

    expect(eventos).toEqual([]);
    expect(arquivoExiste()).toBe(false);
  });

  it('marca a falha, apaga o arquivo e avisa quando a fila está fora do ar', async () => {
    await salvar(CSV_VALIDO);
    fila.erroAoPublicar = new Error('ECONNREFUSED');

    await expect(service.enviar(NOVA)).rejects.toBeInstanceOf(
      FilaIndisponivelError,
    );

    expect(eventos).toEqual(['gravou id-1 março.csv', 'marcou falha id-1']);
    expect(repositorio.motivoDaFalha).toBeTruthy();
    expect(arquivoExiste()).toBe(false);
  });

  it('ainda avisa da fila e apaga o arquivo se também não conseguir marcar a falha', async () => {
    await salvar(CSV_VALIDO);
    fila.erroAoPublicar = new Error('ECONNREFUSED');
    repositorio.erroAoMarcarFalha = new Error('banco fora do ar');

    await expect(service.enviar(NOVA)).rejects.toBeInstanceOf(
      FilaIndisponivelError,
    );

    expect(arquivoExiste()).toBe(false);
  });

  it('não publica e apaga o arquivo quando o banco falha', async () => {
    await salvar(CSV_VALIDO);
    const erro = new Error('banco fora do ar');
    repositorio.erroAoCriar = erro;

    await expect(service.enviar(NOVA)).rejects.toBe(erro);

    expect(eventos).toEqual([]);
    expect(arquivoExiste()).toBe(false);
  });
});
