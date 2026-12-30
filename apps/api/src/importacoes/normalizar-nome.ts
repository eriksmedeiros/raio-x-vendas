// O Multer lê o nome do arquivo como latin1, mas o navegador envia UTF-8
export function normalizarNome(nome: string): string {
  return Buffer.from(nome, 'latin1').toString('utf8');
}
