Título: Processar a planilha em segundo plano

## Objetivo

Gravar as vendas do CSV fora da requisição, em um worker separado da API.

## User Story

- [US1: Enviar uma planilha e ver o faturamento por mês](../epicos/e1-importacao.md)

## Requisitos

- [ ] O worker roda em um processo próprio e consome os jobs da fila.
- [ ] O CSV é lido aos poucos, sem carregar o arquivo inteiro na memória.
- [ ] Cada linha é validada: data real, quantidade inteira maior que zero e valor não negativo.
- [ ] Uma linha inválida é guardada com o número, o conteúdo e o motivo, e não interrompe a importação.
- [ ] Um erro que impede o processamento marca a importação como "falhou".

## Critérios de Aceitação

- [ ] A tela mostra o status mudar de "na fila" para "concluída".
- [ ] A soma de vendas e linhas recusadas é igual ao total de linhas da planilha.
- [ ] Os testes da validação e do serviço de importação passam.

## Observações

Tópico em destaque: fila e worker. O aprendizado guiado começa por aqui, processando a planilha dentro da requisição para ver o envio ficar preso. Progresso e recuperação de falhas ficam para US2 e US3.
