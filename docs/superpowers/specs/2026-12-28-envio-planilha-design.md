# Envio da planilha e confirmação

**Issue:** [#1](https://github.com/eriksmedeiros/raio-x-vendas/issues/1) · **História:** [US1](../../epicos/e1-importacao.md)

## Intenção

O lojista envia um CSV e recebe a confirmação na hora, sem esperar o processamento. A confirmação precisa ser verdadeira: "na fila" significa que existe um job para aquela importação.

## Escopo

**Dentro:** tela de envio, validação do cabeçalho, registro da importação, criação do job, Docker Compose e CI.

**Fora:** worker, leitura das linhas e consulta de status (issue #2), faturamento (issue #3), arquivo repetido e republicação de jobs (US3).

## Abordagens

| Abordagem | Situação |
|---|---|
| Monorepo com pacotes | **Escolhida por Erik.** Separa API, worker e tela; custa mais configuração |
| Um backend com duas entradas | Mais simples, mas API e worker dividiriam as dependências |
| Worker dentro da API | Descartada pelo PRD: disputaria CPU com o painel |

## Estrutura

npm workspaces:

- `apps/api`: NestJS, recebe o envio e cria o job.
- `apps/web`: React com Vite; em desenvolvimento, um proxy encaminha `/api` para a API.
- `packages/shared`: schema e migrations do Drizzle, nome da fila e tipo do job.
- `apps/worker`: criado só na issue #2.

O Docker Compose sobe Postgres e Redis, cada um com volume. O Redis usa `appendonly yes` e `maxmemory-policy noeviction`.

## Dados

Tabela `importacoes`:

| Coluna | Conteúdo |
|---|---|
| `id` | UUID gerado pela API |
| `nome_arquivo` | Nome original, só para exibição |
| `status` | `na_fila`, `processando`, `concluida` ou `falhou` |
| `motivo_falha` | Texto, vazio quando não há falha |
| `criada_em` | Data e hora do envio |

O arquivo fica em `uploads/<id>.csv`, pasta fora do Git e definida por variável de ambiente, para o worker ler a mesma. O nome original nunca vira caminho.

O job vai para a fila `importacoes` com `{ importacaoId }` e `jobId` igual ao id da importação.

## Fluxo

`POST /importacoes`, multipart, campo `arquivo`:

1. Salva o arquivo com o id gerado.
2. Valida o conteúdo. Se for inválido, apaga o arquivo e responde 400.
3. Grava a importação como `na_fila`. Se falhar, apaga o arquivo e responde 500.
4. Cria o job. Se falhar, marca a importação como `falhou` com o motivo, apaga o arquivo e responde 503.
5. Responde 202 com `id`, `nomeArquivo`, `status` e `criadaEm`.

O Postgres vem antes da fila para o worker nunca receber um id que ainda não existe.

A criação do job tem limite de 3 segundos, além de `enableOfflineQueue: false`, porque o cliente pode ficar esperando a conexão em vez de dar erro.

## Validação

- A primeira linha deve ser `data,pedido,produto,quantidade,valor_unitario`, nessa ordem. BOM e espaços em volta dos nomes são ignorados.
- Arquivo vazio ou só com cabeçalho é recusado.
- A mensagem de recusa mostra o cabeçalho esperado e cita a vírgula, já que o Excel em português costuma salvar com ponto e vírgula.
- Acima de 20 MB, a resposta é 413.
- A validação lê só o começo do arquivo. As linhas são validadas na issue #2.

## Tela

Uma página com escolha do arquivo e botão de enviar, desabilitado durante o envio. Depois, mostra o nome do arquivo e "Na fila", ou a mensagem de erro. No 503: "Não foi possível iniciar a importação. Tente enviar de novo em instantes."

## Testes e CI

TDD na validação do CSV e no serviço de envio, com repositório, fila e armazenamento falsos:

- sucesso grava antes de criar o job, e o job leva só o id
- falha na fila marca `falhou` e apaga o arquivo
- falha no banco não cria job e apaga o arquivo
- arquivo inválido não grava nem cria job

O CI roda build, lint e testes em cada PR. Não precisa de Postgres nem Redis.

## Aprendizado

O aprendizado guiado de fila e worker continua na issue #2. Aqui há só o experimento da escrita dupla: derrubar o Redis no meio do envio, sem o tratamento de falha, e ver a importação presa em "na fila".

Erik escreve o trecho central do serviço de envio, que cobre os passos 3 e 4 do fluxo. A IA escreve o restante e os testes.

## Limites conhecidos

- Se a API cair entre os passos 3 e 4, ou se o Postgres também falhar ao marcar `falhou`, a importação fica presa em `na_fila`. A republicação entra na US3, se houver tempo.
- Se o limite de 3 segundos vencer, o job ainda pode ter sido criado. O worker da issue #2 deve ignorar importações que não estejam `na_fila`.
