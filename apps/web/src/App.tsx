import { EnvioPlanilha } from './EnvioPlanilha.tsx';

export function App() {
  return (
    <main className="pagina">
      <p className="marca">Raio-x de vendas</p>
      <h1>Envie sua planilha de vendas</h1>
      <p className="instrucao">
        A primeira linha do arquivo precisa ter estas cinco colunas, nesta
        ordem. Salve em CSV separado por vírgula, com até 20 MB.
      </p>
      <EnvioPlanilha />
    </main>
  );
}
