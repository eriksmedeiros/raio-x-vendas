# Raio-x de vendas

Painel que transforma planilhas de vendas em faturamento por mês, produtos mais vendidos e meses em queda.

Em construção. Hoje o lojista já envia um CSV e recebe a confirmação de que a importação está na fila. Veja o [PRD](docs/prd.md) e o [quadro](https://github.com/users/eriksmedeiros/projects/4).

## Requisitos

- Node.js 24 ou mais novo
- Docker com Docker Compose

## Como rodar

```bash
npm install
cp .env.example .env
docker compose up -d --wait
npm run db:migrate
npm run build
```

Depois, em dois terminais:

```bash
npm run dev -w @raio-x/api
npm run dev -w @raio-x/web
```

A tela abre em http://localhost:5173.

## Formato da planilha

CSV separado por vírgula, com até 20 MB e esta primeira linha:

```
data,pedido,produto,quantidade,valor_unitario
```

## Como testar

```bash
npm test
npm run lint
```

Os testes não precisam de Postgres nem de Redis.

## Estrutura

- `apps/api`: recebe o envio, registra a importação e cria o job
- `apps/web`: tela de envio
- `packages/shared`: tabelas, migrations e contrato da fila
