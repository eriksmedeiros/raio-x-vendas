import { useState, type FormEvent } from 'react';
import { enviarPlanilha } from './enviar-planilha.ts';

const COLUNAS = [
  { letra: 'A', nome: 'data', significado: 'Dia da venda' },
  { letra: 'B', nome: 'pedido', significado: 'Número do pedido' },
  { letra: 'C', nome: 'produto', significado: 'Nome do produto' },
  { letra: 'D', nome: 'quantidade', significado: 'Unidades vendidas' },
  { letra: 'E', nome: 'valor_unitario', significado: 'Preço de uma unidade' },
];

type Resultado =
  { tipo: 'na-fila'; nomeArquivo: string } | { tipo: 'erro'; mensagem: string };

export function EnvioPlanilha() {
  const [arquivo, setArquivo] = useState<File>();
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<Resultado>();

  function escolher(escolhido?: File) {
    if (!escolhido) return;
    setArquivo(escolhido);
    setResultado(undefined);
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!arquivo) {
      setResultado({
        tipo: 'erro',
        mensagem: 'Escolha um arquivo CSV antes de enviar.',
      });
      return;
    }

    setEnviando(true);
    setResultado(undefined);
    try {
      const nomeArquivo = await enviarPlanilha(arquivo);
      setResultado({ tipo: 'na-fila', nomeArquivo });
      setArquivo(undefined);
    } catch (erro) {
      setResultado({ tipo: 'erro', mensagem: (erro as Error).message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <ol className={enviando ? 'planilha lendo' : 'planilha'}>
        {COLUNAS.map(({ letra, nome, significado }) => (
          <li key={nome}>
            <span className="letra" aria-hidden="true">
              {letra}
            </span>
            <span className="nome">{nome}</span>
            <span className="significado">{significado}</span>
          </li>
        ))}
      </ol>

      <form className="envio" onSubmit={enviar}>
        <input
          className="arquivo"
          type="file"
          id="arquivo"
          accept=".csv,text/csv"
          aria-describedby="escolhido"
          disabled={enviando}
          // Permite escolher de novo o mesmo arquivo depois de corrigi-lo
          onClick={(evento) => (evento.currentTarget.value = '')}
          onChange={(evento) => escolher(evento.target.files?.[0])}
        />
        <label className="botao escolher" htmlFor="arquivo">
          {arquivo ? 'Trocar arquivo' : 'Escolher arquivo'}
        </label>
        <span className="escolhido" id="escolhido">
          {arquivo?.name ?? 'Nenhum arquivo escolhido'}
        </span>
        <button className="botao enviar" type="submit" disabled={enviando}>
          {enviando ? 'Enviando…' : 'Enviar planilha'}
        </button>
      </form>

      <div className="resultado" role="status">
        {resultado?.tipo === 'na-fila' && (
          <div className="sucesso">
            <strong>{resultado.nomeArquivo}</strong>
            <span className="na-fila">Na fila</span>
          </div>
        )}
        {resultado?.tipo === 'erro' && (
          <div className="erro">
            <svg viewBox="0 0 28 28" aria-hidden="true">
              <path d="M14 2 27 25H1Z" fill="currentColor" />
              <path d="M14 10v7M14 19.5v2.5" stroke="#fff" strokeWidth="2.5" />
            </svg>
            <p>{resultado.mensagem}</p>
          </div>
        )}
      </div>
    </>
  );
}
