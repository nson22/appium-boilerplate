# API Layer for User Provisioning

## Overview

Create a `tests/api/` directory with modular GraphQL API helpers to provision new users with active subscriptions for the TC-86 test case.

## Architecture

```mermaid
graph TD
    A[provisioning.api.ts] --> B[customer.api.ts]
    A --> C[address.api.ts]
    A --> D[cart.api.ts]
    A --> E[payment.api.ts]
    B --> F[graphql-client.ts]
    C --> F
    D --> F
    E --> F
    F --> G[process.env / .env]
```

## File Structure

```
tests/api/
├── graphql-client.ts      # Base GraphQL client using native fetch
├── customer.api.ts         # createCustomer, generateCustomerToken
├── address.api.ts          # createCustomerAddress
├── cart.api.ts             # createEmptyCart, addProductsToCart, applyCouponToCart
├── payment.api.ts          # setPaymentMethodOnCart, placeOrder
└── provisioning.api.ts     # Orchestrator: chains all calls to provision a new user
```

## API Call Sequence

```mermaid
sequenceDiagram
    participant Test as TC-86 Test
    participant P as provisioning.api
    participant C as customer.api
    participant A as address.api
    participant Cart as cart.api
    participant Pay as payment.api
    participant GQL as GraphQL API

    Test->>P: provisionNewUser - email, password, cpf
    P->>C: createCustomer
    C->>GQL: mutation createCustomer
    GQL-->>C: customer data
    P->>C: generateCustomerToken
    C->>GQL: mutation generateCustomerToken
    GQL-->>C: Bearer token
    P->>A: createCustomerAddress - token
    A->>GQL: mutation createCustomerAddress
    GQL-->>A: address id
    P->>Cart: createEmptyCart - token
    Cart->>GQL: mutation createEmptyCart
    GQL-->>Cart: cartId
    P->>Cart: addProductsToCart - token, cartId
    Cart->>GQL: mutation addProductsToCart
    GQL-->>Cart: cart data
    P->>Cart: applyCouponToCart - token, cartId
    Cart->>GQL: mutation applyCouponToCart
    GQL-->>Cart: cart data
    P->>Pay: setPaymentMethodOnCart - token, cartId
    Pay->>GQL: mutation setPaymentMethodOnCart
    GQL-->>Pay: cart data
    P->>Pay: placeOrder - token, cartId
    Pay->>GQL: mutation placeOrder
    GQL-->>Pay: order number
    P-->>Test: email + password of provisioned user
```

## Environment Variables to Add

```env
# ZiYou GraphQL API
API_GRAPHQL_URL=https://qa.ziyou.com.br/graphql
API_TENANT=ziyou
API_SUBSCRIPTION_SKU=club
API_COUPON_CODE=CLUB12
API_PAYMENT_CODE=payment_service_free

# New User Defaults
API_NEW_USER_FIRSTNAME=Test
API_NEW_USER_LASTNAME=Automation
API_NEW_USER_PASSWORD=test123
API_NEW_USER_PHONE=92993012809
API_NEW_USER_DOC_TYPE=CPF
API_NEW_USER_GENDER=4
API_NEW_USER_DOB=2000-01-01

# Default Address
API_DEFAULT_CITY=São Paulo
API_DEFAULT_POSTCODE=01001001
API_DEFAULT_STREET=Praça da Sé
API_DEFAULT_NUMBER=01
API_DEFAULT_NEIGHBORHOOD=Sé
API_DEFAULT_REGION=São Paulo
API_DEFAULT_REGION_CODE=SP
API_DEFAULT_REGION_ID=508
```

## Key Design Decisions

- Uses native `fetch` since the project targets Node >= 18
- ESM module system to match project config
- Each API module exports individual functions, not classes
- `provisioning.api.ts` generates unique emails using CPF: `{firstname}.{lastname}+{cpf}@ziyou.com.br`
- The CPF can be randomly generated or provided via parameter
- Token management is handled by the orchestrator and passed down to dependent calls
- A `createEmptyCart` mutation is needed but not in the original document - will need to be added
