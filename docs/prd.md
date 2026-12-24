# PRD: Raio-x de vendas

## Visão

Para lojistas que guardam as vendas em planilhas grandes e não enxergam o próprio negócio, o Raio-x de vendas é um painel que transforma um CSV em faturamento, produtos mais vendidos e meses em queda. Diferente de abrir a planilha e montar fórmulas, o lojista só envia o arquivo e continua usando o painel enquanto ele é processado.

## Objetivos

- O lojista vê o faturamento por mês sem montar nenhuma fórmula.
- O painel continua respondendo durante a importação de 100 mil linhas.
- Os números são confiáveis: nenhuma venda é contada duas vezes por falha ou repetição.

## MVP

| Dentro | Fora |
|---|---|
| CSV com colunas fixas | XLSX e mapeamento de colunas |
| Importação em segundo plano com progresso | Vários lojistas e login |
| Faturamento por mês | Previsões e exportação de relatórios |
| Recuperação de falhas sem duplicar vendas | Demonstração no ar |

O MVP são as histórias P1. As P2 e P3 entram se couberem nas 7h, e saem da menor prioridade para a maior.

## Épicos e histórias

| Épico | História | Prioridade | Tópico em destaque |
|---|---|---|---|
| [E1: Importação de planilhas](epicos/e1-importacao.md) | US1: Enviar uma planilha e ver o faturamento por mês | P1 | Fila e worker |
| | US2: Enviar 100 mil linhas e continuar usando o painel | P1 | Bloqueio do event loop |
| | US3: Falha na importação não duplica vendas | P1 | Idempotência |
| | US6: Ver as linhas recusadas e o motivo | P3 | |
| [E2: Leitura do negócio](epicos/e2-leitura-do-negocio.md) | US4: Identificar os meses em queda | P2 | |
| | US5: Ver os produtos mais vendidos | P2 | |

## Regras de negócio

- O CSV tem as colunas `data, pedido, produto, quantidade, valor_unitario`.
- Faturamento é a soma de `quantidade × valor_unitario`.
- O painel soma apenas importações concluídas.
- Linha inválida não interrompe a importação.
- O mesmo arquivo não pode ser importado duas vezes, exceto se a importação anterior falhou.

## Decisões técnicas

| Decisão | Motivo |
|---|---|
| NestJS, PostgreSQL e React com Vite | Base que Erik já domina; o esforço vai para os tópicos em destaque |
| BullMQ com Redis, e não RabbitMQ | Há um produtor e um consumidor; progresso, estado e novas tentativas já vêm prontos |
| Worker em processo separado da API | A leitura do CSV não disputa CPU com o painel |
| Progresso consultado a cada 1s | Suficiente para uma barra de progresso, sem WebSocket |

## Prova

Comparar o p95 do painel em três situações: sem importação, com a importação no worker e com a importação dentro da API.

## Limite conhecido

Só arquivos idênticos são reconhecidos como repetidos. Dois arquivos diferentes com os mesmos pedidos somam as vendas em dobro.
