# E1: Importação de planilhas

**Resultado:** o lojista envia uma planilha grande e confia nos números, sem esperar nem repetir o trabalho.

**PRD:** [Raio-x de vendas](../prd.md)

## US1: Enviar uma planilha e ver o faturamento por mês (P1)

Como lojista, quero enviar minha planilha de vendas e ver o faturamento por mês para entender como o negócio está indo.

**Tópico em destaque:** fila e worker

- [ ] O envio é confirmado sem esperar o fim do processamento.
- [ ] Ao terminar, o painel mostra o faturamento de cada mês da planilha.
- [ ] Os valores batem com os da planilha de exemplo.
- [ ] Um arquivo fora do formato é recusado com uma mensagem clara.

**Issues**

1. [Enviar a planilha e receber a confirmação](https://github.com/eriksmedeiros/raio-x-vendas/issues/1)
2. [Processar a planilha em segundo plano](https://github.com/eriksmedeiros/raio-x-vendas/issues/2)
3. [Mostrar o faturamento por mês](https://github.com/eriksmedeiros/raio-x-vendas/issues/3)

## US2: Enviar 100 mil linhas e continuar usando o painel (P1)

Como lojista, quero acompanhar o progresso de uma planilha grande e continuar usando o painel para não parar meu trabalho.

**Tópico em destaque:** bloqueio do event loop

- [ ] A tela mostra quantas linhas foram processadas do total.
- [ ] O progresso continua correto depois de recarregar a página.
- [ ] O painel responde durante a importação de 100 mil linhas, com o p95 medido nas três situações do PRD.

## US3: Falha na importação não duplica vendas (P1)

Como lojista, quero que uma falha no meio da importação não duplique minhas vendas para confiar no faturamento.

**Tópico em destaque:** idempotência

- [ ] Derrubar o worker no meio e religá-lo conclui a importação com o total correto.
- [ ] O mesmo arquivo enviado de novo é recusado com uma explicação.
- [ ] Uma importação que falhou pode ser reenviada.

## US6: Ver as linhas recusadas e o motivo (P3)

Como lojista, quero ver quais linhas foram recusadas e por quê para corrigir a planilha.

- [ ] A lista mostra o número da linha, o conteúdo e o motivo.
- [ ] A soma de linhas aceitas e recusadas é igual ao total da planilha.
