# Plano: envio da planilha e confirmação (issue #1)

> Para agentes: executar com `superpowers:executing-plans`, tarefa por tarefa.

**Objetivo:** o lojista envia um CSV e vê a importação "Na fila", ou uma mensagem clara de erro.
**Arquitetura:** npm workspaces com `apps/api` (NestJS), `apps/web` (React + Vite) e `packages/shared` (Drizzle e contrato da fila). Postgres e Redis via Docker Compose.
**Spec:** `docs/superpowers/specs/2026-12-28-envio-planilha-design.md`

## Restrições globais

- Testes só em serviços e transformação de dados, nunca em componentes, guards ou DTOs.
- Commits breves, sem corpo e sem menção a IA. Comentários só quando o motivo não for óbvio.
- TypeScript e test runner nas versões que o scaffold do Nest 12 trouxer.
- `apps/worker`, consulta de status e detecção de arquivo repetido ficam fora.

## Direção visual

**Paleta:** a fórmula pede um `X`, que você não definiu. Proponho `X = 205°`, o azul de um filme de raio-x, com `S = 80%` e `B = 58%`.

- **Principal** `#1e6394`: botão e links. Contraste de 6,43 com texto branco.
- **Destaque** `#d3eb2f` (67,5°): só a marca de "Na fila", bem abaixo de 10% da tela.
- **Claro** `#d5e6f2`: fundo. `#c5d5e0` (B 88%) para áreas sobre branco.
- **Escuro** `#062338`: texto e hover. Contraste de 12,59 sobre o Claro, acima dos 4,5 exigidos.
- O Destaque tem só 1,05 de contraste com o Claro. Ele nunca será texto e sempre levará texto Escuro por cima (12,02).
- A paleta não tem vermelho: o erro se distingue por ícone, texto e borda Escura.

**Layout:** uma coluna alinhada à esquerda. O elemento marcante é o cabeçalho de uma planilha com as cinco colunas esperadas, para o lojista conferir o formato antes de enviar.
**Tipografia:** Archivo, servida pelo próprio projeto, em dois pesos.
**Textos:** botão "Enviar planilha"; sucesso "Na fila"; erros dizem o que corrigir.

## Pontos de atenção

Entradas que a spec não detalha, cada uma ligada à tarefa que a cobre:

- Nome com acento (`março.csv`) aparece correto, e não `marÃ§o.csv` (tarefa 3).
- Cabeçalho com quebra de linha do Windows é aceito (tarefa 3).
- Cabeçalho com nomes entre aspas é aceito (tarefa 3).
- XLSX renomeado para `.csv` é recusado com a mensagem de formato (tarefa 3).
- API fora do ar: a tela mostra o erro e libera o botão de novo (tarefa 6, conferência manual).

## Tarefa 1: protótipo da tela

- [x] Copiar este plano para `docs/superpowers/plans/` e commitar.
- [x] Criar um HTML descartável, fora do Git, com cinco estados: inicial, arquivo escolhido, enviando, na fila e erro.
- [x] Conferir em 375 px e 1280 px, com foco visível no teclado e contraste mínimo de 4,5:1.
- [x] **Parada:** você aprova a tela e o `X`, ou pede ajustes.

## Tarefa 2: base do monorepo

**Arquivos:** `package.json`, `docker-compose.yml`, `.env.example`, `.gitignore`, `packages/shared/src/{schema,fila,index}.ts`, `packages/shared/drizzle/`, scaffolds de `apps/api` e `apps/web`, `.github/workflows/ci.yml`
**Produz:** `importacoes` (tabela), `StatusImportacao`, `FILA_IMPORTACOES = 'importacoes'`, `JobImportacao = { importacaoId: string }`

- [x] Criar os workspaces e os scripts `build`, `lint`, `test`, `db:generate` e `db:migrate` na raiz.
- [x] Compose com volumes e portas só em `127.0.0.1`; Redis com `appendonly yes` e `noeviction`.
- [x] Criar o schema da spec e gerar a primeira migration.
- [x] CI em cada PR: `npm ci`, build, lint e testes.
- [x] Verificar: `docker compose up -d` deixa os dois serviços saudáveis, `npm run db:migrate` cria a tabela, e build e lint passam.
- [x] Commit: `chore: configura monorepo, banco, fila e CI`

## Tarefa 3: validação do arquivo

**Arquivos:** `apps/api/src/importacoes/{validar-cabecalho,normalizar-nome}.ts` e seus testes
**Produz:** `validarCabecalho(caminho: string): Promise<void>`, que lança `ArquivoInvalidoError`; `normalizarNome(nome: string): string`

- [x] Testes que aceitam: cabeçalho exato com uma linha, BOM, espaços, quebra de linha do Windows e aspas.
- [x] Testes que recusam: arquivo vazio, só cabeçalho, ordem trocada, coluna faltando, ponto e vírgula e conteúdo binário.
- [x] Teste: a mensagem contém `data,pedido,produto,quantidade,valor_unitario` e a palavra "vírgula".
- [x] Teste: `normalizarNome` devolve `março.csv` a partir do nome lido como latin1.
- [x] Ver falhar, implementar lendo só o começo do arquivo, ver passar.
- [x] Commit: `feat: valida o cabeçalho da planilha`

## Tarefa 4: serviço de envio e experimento (com você)

**Arquivos:** `apps/api/src/importacoes/{envio.service,portas,repositorio,fila,armazenamento}.ts`, `envio.service.spec.ts`, `fila.spec.ts`, `docs/aprendizado.md`
**Produz:** `EnvioService.enviar({ id, nomeArquivo }): Promise<Importacao>` e `FilaIndisponivelError`
**Usa:** `RepositorioImportacoes.criar` e `.marcarFalha(id, motivo)`, `FilaImportacoes.publicar(id)`, `Armazenamento.caminho(id)` e `.remover(id)`

- [x] Eu escrevo as portas, os adaptadores sem proteção contra falha e os testes do caminho feliz: grava antes de publicar, job só com o id, `jobId` igual ao id, arquivo inválido não grava nem publica e é apagado.
- [x] **Você escreve** `enviar` até esses testes passarem.
- [x] Experimento: parar o Redis, enviar e observar a resposta e a linha presa em `na_fila`. Testar também a API subindo com o Redis já parado.
- [x] Eu escrevo os testes de falha:
  - fila fora do ar marca `falhou`, apaga o arquivo e lança `FilaIndisponivelError`
  - se `marcarFalha` também falhar, o erro continua sendo `FilaIndisponivelError`
  - falha no banco não publica e apaga o arquivo
  - `publicar` rejeita após 3 segundos se a fila não responder
- [x] **Você escreve** o tratamento de falha em `enviar`; eu ponho o limite de 3 segundos e `enableOfflineQueue: false` no adaptador.
- [x] Repetir o experimento: falha em até cerca de 3 segundos e linha como `falhou`.
- [ ] Eu registro previsão e resultado em `docs/aprendizado.md`; **a explicação é sua**.
- [x] Commit: `feat: registra a importação e cria o job`

## Tarefa 5: rota de envio

**Arquivos:** `apps/api/src/importacoes/{importacoes.controller,importacoes.module}.ts`

- [ ] `POST /importacoes`, campo `arquivo`, limite de 20 MB, gravação em `uploads/<id>.csv`.
- [ ] Respostas: 202 com `id`, `nomeArquivo`, `status` e `criadaEm`; 400 inválido ou sem arquivo; 413 acima do limite; 500 banco; 503 fila.
- [ ] Verificar com `curl` os casos 202, 400, 413 e 503, e conferir no Redis que o job leva só `importacaoId`.
- [ ] Commit: `feat: adiciona rota de envio da planilha`

## Tarefa 6: tela de envio

**Arquivos:** `apps/web/src/{App,EnvioPlanilha}.tsx`, `apps/web/src/enviar-planilha.ts`, `apps/web/src/estilos.css`, `apps/web/vite.config.ts`

- [ ] Levar o protótipo aprovado para React, com a paleta em variáveis CSS e o proxy `/api`.
- [ ] Botão desabilitado durante o envio; resultado anunciado para leitores de tela.
- [ ] Verificar no navegador: sucesso, ponto e vírgula, Redis parado e API parada.
- [ ] Commit: `feat: adiciona tela de envio`

## Tarefa 7: fechar a issue

- [ ] Atualizar o README com requisitos, como rodar e como testar.
- [ ] Rodar build, lint e testes a partir de uma instalação limpa e revisar o diff completo.
- [ ] Push e PR com `Closes #1`; mover o cartão para "Em revisão" e conferir o CI.
- [ ] **Você** protege a `main` exigindo o CI, lê o diff e faz o merge.

## Execução

Em uma sessão nova, com uma revisão independente no fim. A sessão principal conduz a tarefa 4, porque Erik participa dela.
Antes da tarefa 2, Erik precisa abrir o Docker Desktop.
O `X = 205°` ainda é proposta: confirmar com Erik na parada da tarefa 1.

## Contexto para a nova sessão

- Processo dos projetos: `C:\Users\Erik\Documents\projetos\roleta-projetos\docs\processo.md`. No aprendizado guiado, dar pistas antes de respostas.
- Branch: `feature/1-enviar-planilha-receber-confirmação`.
- A issue #2 tem o próprio experimento de fila e worker; o daqui é só o da escrita dupla.
- Paleta em HSB, para recalcular se o `X` mudar:
  - Principal: `H = X`, `S = S_base`, `B = B_base` (entre 55% e 75%)
  - Destaque: `H = (X - 137,5 + 360) mod 360`, `S = min(S_base, 85%)`, `B = 92%`, no máximo 10% da tela
  - Claro: `H = X`, `S = 12%`, `B = 95%` ou `88%` sobre branco
  - Escuro: `H = X`, `S = min(S_base + 10%, 95%)`, `B = max(B_base × 0,382, 18%)`
  - Contraste mínimo de 4,5:1 do Escuro sobre o Claro

Previsões de Erik, já respondidas, para `docs/aprendizado.md`:

- **Job sem worker e API reiniciada:** o job espera na fila até um worker subir; nada se perde, porque a fila fica no Redis, fora da API.
- **Por que só o id:** envio leve, sem sobrecarregar a rede, e mais facilidade para tratar erros, cancelar e tentar de novo.
- **Redis cai depois do `INSERT`:** o lojista vê um erro de conexão e, uma hora depois, uma tela de tentativa de reconexão. Quando o Redis volta, uma rotina busca as importações pendentes no Postgres e as republica.
- **Ordem invertida:** o worker pode puxar um job sem referência no Postgres, por ser mais rápido que o `INSERT`.
