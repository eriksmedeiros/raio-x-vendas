# Aprendizado

## Escrita dupla: Postgres e fila

O envio grava a importação no Postgres e cria o job no Redis. São dois sistemas, sem transação em comum.

### Previsões

- **Job sem worker e API reiniciada:** o job espera na fila até um worker subir; nada se perde, porque a fila fica no Redis, fora da API.
- **Por que só o id:** envio leve, sem sobrecarregar a rede, e mais facilidade para tratar erros, cancelar e tentar de novo.
- **Redis cai depois do `INSERT`:** o lojista vê um erro de conexão e, uma hora depois, uma tela de tentativa de reconexão. Quando o Redis volta, uma rotina busca as importações pendentes no Postgres e as republica.
- **Ordem invertida:** o worker pode puxar um job sem referência no Postgres, por ser mais rápido que o `INSERT`.
- **Redis parado, sem tratamento:** o lojista vê que o arquivo está na fila, aguardando processamento até o Redis voltar.
- **Redis parado, com `try/catch`:** a importação terminaria como `falhou`, porque `publicar` falharia e cairia no `catch`.

### O que o experimento mostrou

| Situação | Sem tratamento | Com limite de 3 s e tratamento |
|---|---|---|
| Redis para com a API rodando | Sem resposta por 35 s, linha `na_fila`; 202 aos 38 s, quando o Redis voltou | Erro imediato, linha `falhou`, arquivo apagado |
| API sobe com o Redis parado | Sem resposta; ao encerrar a API, linha `na_fila` sem job | Erro em 3,1 s, linha `falhou`, arquivo apagado |

- `publicar` não falhava: ficava esperando a conexão. Sem um limite de tempo, um `catch` não teria o que tratar.
- Depois do limite de 3 s, o job ainda foi criado quando o Redis voltou, com a importação já em `falhou`. O worker precisa ignorar importações que não estejam `na_fila`.

### Explicação de Erik

_A escrever._

### Quando não usar

_A escrever._
