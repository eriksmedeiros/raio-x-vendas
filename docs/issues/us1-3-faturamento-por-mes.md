Título: Mostrar o faturamento por mês

## Objetivo

Exibir no painel o faturamento de cada mês das planilhas já importadas.

## User Story

- [US1: Enviar uma planilha e ver o faturamento por mês](../epicos/e1-importacao.md)

## Requisitos

- [ ] A API devolve o faturamento agrupado por mês.
- [ ] Só importações concluídas entram na soma.
- [ ] O painel mostra um gráfico por mês e o faturamento total.
- [ ] Sem vendas importadas, o painel convida a enviar a primeira planilha.
- [ ] O repositório traz uma planilha de exemplo com totais conhecidos.

## Critérios de Aceitação

- [ ] Os valores do painel batem com os totais da planilha de exemplo.
- [ ] Uma importação em andamento não altera os valores exibidos.
- [ ] Os testes do cálculo do faturamento passam.

## Observações

A variação entre meses fica para a US4.
