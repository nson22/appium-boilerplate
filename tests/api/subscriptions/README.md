# Subscriptions API Test Collections

Este diretório contém coleções para testar a API de assinaturas ZiYou, incluindo o fluxo de pagamento com cartão de crédito.

## Coleções

### Postman Collection

O arquivo [`postman-collection.json`](./postman-collection.json) contém uma coleção completa para o Postman com todas as requisições necessárias para completar o fluxo de compra de uma assinatura Club com cartão de crédito.

**Importação:**

1. Abra o Postman
2. Clique em "Import" (no canto superior esquerdo)
3. Selecione o arquivo `postman-collection.json`
4. Configure as variáveis de ambiente:
    - `graphqlUrl` = `https://qa.ziyou.com.br/graphql`
    - `userEmail` = Seu e-mail registrado
    - `userPassword` = Sua senha
    - `token`, `cartId` e `vaultId` serão preenchidos durante a execução

### Insomnia Collection

O arquivo [`insomnia-collection.json`](./insomnia-collection.json) contém uma coleção para o Insomnia com todas as requisições necessárias.

**Importação:**

1. Abra o Insomnia
2. Clique no menu "Application" (ou pressione Ctrl+,)
3. Vá para "Data" > "Import Data" > "From File"
4. Selecione o arquivo `insomnia-collection.json`
5. Configure as variáveis de ambiente no ambiente "Base Environment":
    - `graphqlUrl` = `https://qa.ziyou.com.br/graphql`
    - `userEmail` = Seu e-mail registrado
    - `userPassword` = Sua senha
    - `token`, `cartId` e `vaultId` serão preenchidos durante a execução

## Sequência de Execução

Para testar o fluxo completo, execute as requests na seguinte ordem:

1. **Generate Customer Token** - Login (salve o token retornado na variável `token`)
2. **Create Customer Address** - Cria endereço (opcional se já existir)
3. **Create Empty Cart** - Cria carrinho (salve o ID retornado na variável `cartId`)
4. **Add Products To Cart** - Adiciona produto Club ao carrinho
5. **Create Credit Card Token** - Tokeniza cartão de crédito (salve o `id` retornado na variável `vaultId`)
6. **Set Payment Method (Credit Card)** - Define método de pagamento com cartão
7. **Place Order** - Finaliza o pedido

## Cartão de Teste

O cartão de teste padrão utilizado nas requisições:

| Campo     | Valor              |
| --------- | ------------------ |
| Número    | `4444444444444448` |
| Titular   | `Test Automation`  |
| Expiração | `12/2040`          |
| CVV       | `123`              |
| Bandeira  | `Visa`             |

## Script Automatizado

Além das coleções para importação manual, este diretório também contém um script automatizado que executa todo o fluxo:

```bash
npx ts-node --esm tests/api/subscriptions/checkout-with-credit-card.ts
```

Para mais informações sobre o fluxo de pagamento com cartão, consulte a documentação em [`docs/order-checkout-flow.md`](../../../docs/order-checkout-flow.md).
