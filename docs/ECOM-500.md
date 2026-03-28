# Casos de Teste

**Base URL:** `https://qa.ziyou.com.br/api/campaigns/cart-redirect`

### Legenda de Status

- 🟢 Implementado — já existe no spec atual
- 🟡 Parcialmente implementado
- 🔴 Não implementado

### 1. Parâmetros Obrigatórios

| ID     | Cenário                           | URL Completa                                                                | Resultado Esperado                                                | Status |
| ------ | --------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------ |
| TC-001 | Redirect com SKU e qty válidos    | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`     | Carrinho criado, produto adicionado, redireciona para `/carrinho` | 🟢     |
| TC-002 | Redirect com SKU diferente        | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU150BS-1&qty=1`   | Carrinho criado, produto adicionado, redireciona para `/carrinho` | 🟢     |
| TC-003 | Quantidade aleatória entre 1 e 10 | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=5`     | Produto adicionado com a quantidade correta                       | 🟢     |
| TC-004 | SKU inexistente ou inválido       | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=INVALID_SKU&qty=1` | Retorna erro ou redireciona com mensagem de erro                  | 🔴     |
| TC-005 | Sem parâmetro sku                 | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?qty=1`                 | Retorna erro 400 — parâmetro obrigatório ausente                  | 🔴     |
| TC-006 | Sem parâmetro qty                 | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS`           | Retorna erro 400 — parâmetro obrigatório ausente                  | 🔴     |
| TC-007 | qty com valor zero                | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=0`     | Retorna erro 400 — quantidade inválida                            | 🔴     |
| TC-008 | qty com valor negativo            | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=-1`    | Retorna erro 400 — quantidade inválida                            | 🔴     |
| TC-009 | qty com valor não numérico        | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=abc`   | Retorna erro 400 — tipo inválido                                  | 🔴     |

### 2. Parâmetros Opcionais — Accessories

| ID     | Cenário                          | URL Completa                                                                                               | Resultado Esperado                                       | Status |
| ------ | -------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------ |
| TC-010 | Produto com múltiplos acessórios | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&accessories=TABLET_M10,Halter_24kg` | Produto principal + 2 acessórios no carrinho             | 🟢     |
| TC-011 | Produto com um acessório         | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU150BS-1&qty=1&accessories=TABLET_M10`           | Produto principal + 1 acessório no carrinho              | 🟢     |
| TC-012 | Acessório com SKU inválido       | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&accessories=INVALID_ACC`            | Produto principal adicionado; acessório ignorado ou erro | 🔴     |
| TC-013 | Lista de acessórios vazia        | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&accessories=`                       | Apenas o produto principal no carrinho                   | 🔴     |

### 3. Parâmetros Opcionais — Promo / Cupom

| ID     | Cenário                    | URL Completa                                                                                 | Resultado Esperado                                       | Status |
| ------ | -------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------ |
| TC-014 | Cupom válido aplicado      | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&promo=CUPOM_VALIDO`   | Cupom aplicado no carrinho, desconto visível             | 🔴     |
| TC-015 | Cupom inválido ou expirado | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&promo=CUPOM_INVALIDO` | Carrinho criado sem desconto; mensagem de cupom inválido | 🔴     |
| TC-016 | Cupom vazio                | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&promo=`               | Carrinho criado normalmente sem cupom                    | 🔴     |

### 4. Parâmetros Opcionais — Mode

| ID     | Cenário                            | URL Completa                                                                          | Resultado Esperado                     | Status |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------- | ------ |
| TC-017 | Mode padrão omitido — default rent | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`               | Produto adicionado no modo `rent`      | 🔴     |
| TC-018 | Mode explícito rent                | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&mode=rent`     | Produto adicionado no modo `rent`      | 🔴     |
| TC-019 | Mode purchase                      | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&mode=purchase` | Produto adicionado no modo `purchase`  | 🔴     |
| TC-020 | Mode inválido                      | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&mode=invalid`  | Retorna erro 400 ou usa default `rent` | 🔴     |

### 5. Parâmetros Opcionais — Target / Redirecionamento

| ID     | Cenário                                   | URL Completa                                                                                         | Resultado Esperado                                              | Status |
| ------ | ----------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------ |
| TC-021 | Target padrão omitido — default /carrinho | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`                              | Redireciona para `/carrinho`                                    | 🟢     |
| TC-022 | Target para checkout                      | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&target=checkout`              | Redireciona para `/checkout`                                    | 🟢     |
| TC-023 | Target com path customizado               | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&target=/pagina-intermediaria` | Redireciona para o path informado                               | 🔴     |
| TC-024 | Target com URL externa maliciosa          | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&target=https://evil.com`      | Bloqueia redirecionamento externo; redireciona para `/carrinho` | 🔴     |

### 6. Tracking UTM — Captura e Persistência

| ID     | Cenário                       | URL Completa                                                                                                                                                                     | Resultado Esperado                                | Status |
| ------ | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------ |
| TC-025 | Todos os UTMs presentes       | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&utm_source=crm&utm_medium=email&utm_campaign=teste_campanha&utm_content=product_banner&utm_term=discount` | Todos os 5 UTMs salvos em cookies                 | 🟢     |
| TC-026 | Apenas UTMs parciais          | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&utm_source=crm&utm_campaign=teste_campanha`                                                               | utm_source e utm_campaign salvos; demais ausentes | 🔴     |
| TC-027 | Nenhum UTM informado          | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`                                                                                                          | Carrinho criado normalmente; sem cookies de UTM   | 🔴     |
| TC-028 | UTMs com caracteres especiais | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&utm_campaign=promo%2050%25off`                                                                            | UTMs decodificados e salvos corretamente          | 🔴     |

### 7. Tracking GTM — Eventos

| ID     | Cenário                              | URL Completa                                                            | Resultado Esperado                                                | Status |
| ------ | ------------------------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------- | ------ |
| TC-029 | Cookie fire_add_to_cart_event criado | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1` | Cookie `fire_add_to_cart_event` presente após redirect            | 🟡     |
| TC-030 | Evento addToCart no dataLayer        | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1` | `window.dataLayer` contém evento `addToCart` com dados do produto | 🟡     |
| TC-031 | Dados do produto no evento addToCart | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1` | Evento contém SKU, qty e informações do produto                   | 🔴     |

### 8. Comportamento do Carrinho

| ID     | Cenário                                    | URL Completa                                                              | Pré-condição                        | Resultado Esperado                              | Status |
| ------ | ------------------------------------------ | ------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------- | ------ |
| TC-032 | Criar novo carrinho sem sessão prévia      | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`   | Limpar cookies de sessão antes      | Novo carrinho criado com o produto              | 🔴     |
| TC-033 | Mesclar com carrinho existente             | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU150BS-1&qty=1` | Já ter ZU120BS no carrinho          | Produto adicionado sem remover itens anteriores | 🔴     |
| TC-034 | Sobrescrever itens no carrinho             | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=2`   | Já ter ZU120BS qty=1 no carrinho    | Quantidade do produto atualizada para 2         | 🔴     |
| TC-035 | Múltiplos acessos à mesma URL              | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`   | Acessar a mesma URL 2x consecutivas | Comportamento consistente; sem duplicação       | 🔴     |
| TC-036 | Acesso rápido consecutivo — race condition | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`   | Abrir em 2 abas simultaneamente     | Sem erro de concorrência; carrinho consistente  | 🔴     |

### 9. Segurança

| ID     | Cenário                                | URL Completa                                                                                            | Resultado Esperado                                 | Status |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------ |
| TC-037 | URL pública acessível sem autenticação | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`                                 | Carrinho criado para visitante anônimo             | 🔴     |
| TC-038 | Prevenção de open redirect             | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&target=//evil.com`               | Bloqueia redirecionamento; usa default `/carrinho` | 🔴     |
| TC-039 | Injeção de parâmetros via SKU — XSS    | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=%3Cscript%3Ealert%281%29%3C%2Fscript%3E&qty=1` | Input sanitizado; retorna erro 400                 | 🔴     |
| TC-040 | URL com token expirado — se aplicável  | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&token=EXPIRED_TOKEN`             | Retorna erro 403 ou página de erro                 | 🔴     |
| TC-041 | Campanha antiga / URL obsoleta         | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=SKU_DESCONTINUADO&qty=1`                       | Comportamento definido: erro ou fallback para home | 🔴     |

### 10. Performance e Edge Cases

| ID     | Cenário                                 | URL Completa                                                                                        | Resultado Esperado                        | Status |
| ------ | --------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------ |
| TC-042 | Tempo de resposta do redirect           | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1`                             | Redirect completo em menos de 3 segundos  | 🔴     |
| TC-043 | URL com parâmetros extras desconhecidos | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&foo=bar&baz=qux`             | Parâmetros extras ignorados; fluxo normal | 🔴     |
| TC-044 | Parâmetros com encoding incorreto       | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&utm_campaign=test%ZZinvalid` | Tratamento gracioso; sem crash            | 🔴     |

### 11. Combinação Completa de Parâmetros

| ID     | Cenário                             | URL Completa                                                                                                                                                                                                                                                      | Resultado Esperado                                                                                             | Status |
| ------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------ |
| TC-045 | Todos os parâmetros — modo rent     | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU120BS&qty=1&accessories=TABLET_M10,Halter_24kg&promo=CUPOM_VALIDO&mode=rent&target=/carrinho&utm_source=crm&utm_medium=email&utm_campaign=teste_campanha&utm_content=product_banner&utm_term=discount` | Carrinho com produto + acessórios, cupom aplicado, UTMs em cookies, redireciona para /carrinho                 | 🔴     |
| TC-046 | Todos os parâmetros — modo purchase | `https://qa.ziyou.com.br/api/campaigns/cart-redirect?sku=ZU150BS-1&qty=2&accessories=TABLET_M10&promo=CUPOM_VALIDO&mode=purchase&target=checkout&utm_source=google&utm_medium=cpc&utm_campaign=black_friday&utm_content=ad_banner&utm_term=bike`                  | Carrinho com produto + acessório em modo purchase, cupom aplicado, UTMs em cookies, redireciona para /checkout | 🔴     |

### Resumo

| Categoria                 | Total  | 🟢 Implementado | 🟡 Parcial | 🔴 Não implementado |
| ------------------------- | ------ | --------------- | ---------- | ------------------- |
| Parâmetros Obrigatórios   | 9      | 3               | 0          | 6                   |
| Accessories               | 4      | 2               | 0          | 2                   |
| Promo / Cupom             | 3      | 0               | 0          | 3                   |
| Mode                      | 4      | 0               | 0          | 4                   |
| Target / Redirecionamento | 4      | 2               | 0          | 2                   |
| Tracking UTM              | 4      | 1               | 0          | 3                   |
| Tracking GTM              | 3      | 0               | 2          | 1                   |
| Comportamento do Carrinho | 5      | 0               | 0          | 5                   |
| Segurança                 | 5      | 0               | 0          | 5                   |
| Performance e Edge Cases  | 3      | 0               | 0          | 3                   |
| Combinação Completa       | 2      | 0               | 0          | 2                   |
| **Total**                 | **46** | **8**           | **2**      | **36**              |
