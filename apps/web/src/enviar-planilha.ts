const ERRO_GENERICO =
  'Não foi possível falar com o servidor. Tente enviar de novo em instantes.';
const STATUS_COM_MENSAGEM = [400, 413, 503];

export async function enviarPlanilha(arquivo: File): Promise<string> {
  await conferirLeitura(arquivo);

  const corpo = new FormData();
  corpo.append('arquivo', arquivo);

  const resposta = await fetch('/api/importacoes', {
    method: 'POST',
    body: corpo,
  }).catch(() => {
    throw new Error(ERRO_GENERICO);
  });
  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(
      STATUS_COM_MENSAGEM.includes(resposta.status) && dados.message
        ? dados.message
        : ERRO_GENERICO,
    );
  }
  return dados.nomeArquivo;
}

// O navegador recusa ler um arquivo alterado depois da escolha
async function conferirLeitura(arquivo: File): Promise<void> {
  try {
    await arquivo.slice(0, 1).arrayBuffer();
  } catch {
    throw new Error(
      'O arquivo mudou depois de ser escolhido. Escolha-o de novo.',
    );
  }
}
