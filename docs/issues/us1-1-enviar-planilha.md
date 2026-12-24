Título: Enviar a planilha e receber a confirmação

## Objetivo

Permitir que o lojista envie um CSV pela tela e receba a confirmação na hora, com a importação registrada como "na fila".

## User Story

- [US1: Enviar uma planilha e ver o faturamento por mês](../epicos/e1-importacao.md)

## Requisitos

- [ ] Postgres e Redis sobem com `docker compose up`.
- [ ] A tela permite escolher e enviar um arquivo CSV.
- [ ] A API salva o arquivo, registra a importação, cria o job e responde 202.
- [ ] Arquivo vazio ou sem as colunas esperadas é recusado com uma mensagem clara.
- [ ] O CI roda build, lint e testes em cada PR.

## Critérios de Aceitação

- [ ] Depois do envio, a tela mostra a importação com o status "na fila".
- [ ] O job criado leva só o id da importação.
- [ ] Os testes do serviço de envio passam.

## Observações

O job ainda não é consumido; isso entra na próxima issue.
