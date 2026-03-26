const fetch = require('node-fetch');

let url = 'https://qa.ziyou.com.br/graphql';

let options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'insomnia/10.3.0',
    cookie: 'private_content_version=87ca0f9375a765c14c12f304978d9189; '
  },
  body: '{\n  "query": "mutation createCustomer(\n    $email: String!\n    $password: String!\n    $firstname: String!\n    $lastname: String!\n    $gender: Int\n    $date_of_birth: String\n    $documentNumber: String!\n    $documentType: String!\n    $phoneNumber: String!\n    $tenant: String!\n) {\n    createCustomer(\n        input: {\n            email: $email\n            password: $password\n            firstname: $firstname\n            lastname: $lastname\n            gender: $gender\n            date_of_birth: $date_of_birth\n            documentNumber: $documentNumber\n            documentType: $documentType\n            phoneNumber: $phoneNumber\n            tenant: $tenant\n        }\n    ) {\n        customer {\n            documentNumber\n            email\n\t\t\t\t\t\tphoneNumber\n        }\n    }\n}\n",\n  "operationName": "createCustomer",\n  "variables": {\n    "firstname": "Nilson",\n    "lastname": "Silva",\n    "email": "nilson.silva+35234782352@ziyou.com.br",\n    "phoneNumber": "92993012809",\n    "documentNumber": "35234782352",\n    "date_of_birth": "2000-01-01",\n    "documentType": "CPF",\n    "gender": 4,\n    "is_subscribed": false,\n    "password": "test123",\n    "tenant": "ziyou"\n  }\n}'
};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));


  const fetch = require('node-fetch');

let url = 'https://qa.ziyou.com.br/graphql';

let options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'insomnia/10.3.0',
    cookie: 'private_content_version=87ca0f9375a765c14c12f304978d9189; '
  },
  body: '{\n  "query": "mutation GenerateCustomerToken($email: String!, $password: String!) {\n\tgenerateCustomerToken(email: $email, password: $password) {\n\t\ttoken\n\t}\n}\n",\n  "operationName": "GenerateCustomerToken",\n  "variables": {\n    "email": "nilson.silva+35234782352@ziyou.com.br",\n    "password": "test123"\n  }\n}'
};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));

  const fetch = require('node-fetch');

let url = 'https://qa.ziyou.com.br/graphql';

let options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'insomnia/10.3.0',
    Authorization: 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI2OWJiMDJmMTFmMGNlZDAwMDFiZDg0ZmEiLCJyb2xlcyI6W10sImlzcyI6InVzZXItc2VydmljZS1xYSIsImV4cCI6MTc3Mzg2NzI2NywiaWF0IjoxNzczODYzNjY3LCJ0ZW5hbnQiOiJzdG9yZSIsImVtYWlsIjoibmlsc29uLnNpbHZhKzM1MjM0NzgyMzUyQHppeW91LmNvbS5iciJ9.Bo_UwrdSvFqYBTqTIqELxS7nnXXPM46hPh3Gev4P-Ly0TjmmFB2rZZHkzaR7aRzKirNLfUE-foKg_JJg5_185zIB2W1Ng7gmOaGsN5kV-gPj5wmNbpITzeS8yf-NGufqYqI498n9DK-Z4Lc-WiouFXpm6WZi8AQ5y2xcjjjCtgvVj1iUyMAYRR7mm4V-LeEM6ToAYK3kgZV1-GiIg4zrtWIm4A4xvRnlVwQ1sSQTJ94n-FpwUltbAsHSd4sVwsuRwQ-ZPzAmtM-xZROc2PAMzqpzqtzyXr9rYoptrSO6aToMG4h6KrZlpcoZUHCVDS3q_5AIHnKGcYM9GgKfgogZ6Q',
    cookie: 'private_content_version=87ca0f9375a765c14c12f304978d9189; '
  },
  body: '{\n  "query": "mutation CreateCustomerAddress(\n\t$firstname: String\n\t$lastname: String\n\t$telephone: String\n\t$postcode: String\n\t$street: String\n\t$number: String\n\t$complement: String\n\t$neighborhood: String\n\t$region: String\n\t$region_code: String\n\t$region_id: Int\n\t$city: String\n\t$country_code: CountryCodeEnum\n) {\n\tcreateCustomerAddress(\n\t\tinput: {\n\t\t\tfirstname: $firstname\n\t\t\tlastname: $lastname\n\t\t\ttelephone: $telephone\n\t\t\tpostcode: $postcode\n\t\t\tstreet: [$street]\n\t\t\tnumber: $number\n\t\t\tcomplement: $complement\n\t\t\tneighborhood: $neighborhood\n\t\t\tregion: {\n\t\t\t\tregion: $region\n\t\t\t\tregion_code: $region_code\n\t\t\t\tregion_id: $region_id\n\t\t\t}\n\t\t\tcity: $city\n\t\t\tcountry_code: $country_code\n\t\t\tdefault_billing: true\n\t\t\tdefault_shipping: true\n\t\t}\n\t) {\n\t\tid\n\t\tstreet\n\t}\n}\n",\n  "operationName": "CreateCustomerAddress",\n  "variables": {\n    "city": "São Paulo",\n    "company": "Casa",\n    "firstname": "Test",\n    "lastname": "Automation",\n    "neighborhood": "Sé",\n    "number": "01",\n    "postcode": "01001001",\n    "street": "Praça da Sé",\n    "telephone": "92993012809",\n    "region": "São Paulo",\n    "region_code": "SP",\n    "region_id": 508,\n    "country_code": "BR"\n  }\n}'
};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));

  const fetch = require('node-fetch');

let url = 'https://qa.ziyou.com.br/graphql';

let options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'insomnia/10.3.0',
    Authorization: 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI2OWJiMDJmMTFmMGNlZDAwMDFiZDg0ZmEiLCJyb2xlcyI6W10sImlzcyI6InVzZXItc2VydmljZS1xYSIsImV4cCI6MTc3Mzg2NzI2NywiaWF0IjoxNzczODYzNjY3LCJ0ZW5hbnQiOiJzdG9yZSIsImVtYWlsIjoibmlsc29uLnNpbHZhKzM1MjM0NzgyMzUyQHppeW91LmNvbS5iciJ9.Bo_UwrdSvFqYBTqTIqELxS7nnXXPM46hPh3Gev4P-Ly0TjmmFB2rZZHkzaR7aRzKirNLfUE-foKg_JJg5_185zIB2W1Ng7gmOaGsN5kV-gPj5wmNbpITzeS8yf-NGufqYqI498n9DK-Z4Lc-WiouFXpm6WZi8AQ5y2xcjjjCtgvVj1iUyMAYRR7mm4V-LeEM6ToAYK3kgZV1-GiIg4zrtWIm4A4xvRnlVwQ1sSQTJ94n-FpwUltbAsHSd4sVwsuRwQ-ZPzAmtM-xZROc2PAMzqpzqtzyXr9rYoptrSO6aToMG4h6KrZlpcoZUHCVDS3q_5AIHnKGcYM9GgKfgogZ6Q',
    cookie: 'private_content_version=87ca0f9375a765c14c12f304978d9189; '
  },
  body: '{\n  "query": "mutation (\n\t$cartId: String!\n\t$mode: SaleModeEnum!\n\t$quantity: Float!\n\t$sku: String!\n) {\n\taddProductsToCart(\n\t\tcartId: $cartId\n\t\titems: [{ data: { quantity: $quantity, sku: $sku } }]\n\t\tmode: $mode\n\t\treset: true\n\t) {\n\t\tcart {\n\t\t\tid\n\t\t\tsale_mode\n\t\t\titems {\n\t\t\t\tid\n\t\t\t\tquantity\n\t\t\t\t... on SimpleCartItem {\n\t\t\t\t\tcustomizable_options {\n\t\t\t\t\t\tlabel\n\t\t\t\t\t\tvalues {\n\t\t\t\t\t\t\tvalue\n\t\t\t\t\t\t\tid\n\t\t\t\t\t\t\tlabel\n\t\t\t\t\t\t\tprice {\n\t\t\t\t\t\t\t\ttype\n\t\t\t\t\t\t\t\tunits\n\t\t\t\t\t\t\t\tvalue\n\t\t\t\t\t\t\t}\n\t\t\t\t\t\t}\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t\tprices {\n\t\t\t\t\tprice {\n\t\t\t\t\t\tvalue\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t\tproduct {\n\t\t\t\t\tsku\n\t\t\t\t\tstock_status\n\t\t\t\t}\n\t\t\t\tquantity\n\t\t\t}\n\t\t}\n\t}\n}\n",\n  "variables": {\n    "cartId": "pWjwQcMmSWXptz69AVnrLIDOLIwE5VSc",\n    "mode": "RENT",\n    "quantity": 1,\n    "sku": "club"\n  }\n}'
};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));

  const fetch = require('node-fetch');

let url = 'https://qa.ziyou.com.br/graphql';

let options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'insomnia/10.3.0',
    Authorization: 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI2OWJiMDJmMTFmMGNlZDAwMDFiZDg0ZmEiLCJyb2xlcyI6W10sImlzcyI6InVzZXItc2VydmljZS1xYSIsImV4cCI6MTc3Mzg2NzI2NywiaWF0IjoxNzczODYzNjY3LCJ0ZW5hbnQiOiJzdG9yZSIsImVtYWlsIjoibmlsc29uLnNpbHZhKzM1MjM0NzgyMzUyQHppeW91LmNvbS5iciJ9.Bo_UwrdSvFqYBTqTIqELxS7nnXXPM46hPh3Gev4P-Ly0TjmmFB2rZZHkzaR7aRzKirNLfUE-foKg_JJg5_185zIB2W1Ng7gmOaGsN5kV-gPj5wmNbpITzeS8yf-NGufqYqI498n9DK-Z4Lc-WiouFXpm6WZi8AQ5y2xcjjjCtgvVj1iUyMAYRR7mm4V-LeEM6ToAYK3kgZV1-GiIg4zrtWIm4A4xvRnlVwQ1sSQTJ94n-FpwUltbAsHSd4sVwsuRwQ-ZPzAmtM-xZROc2PAMzqpzqtzyXr9rYoptrSO6aToMG4h6KrZlpcoZUHCVDS3q_5AIHnKGcYM9GgKfgogZ6Q',
    cookie: 'private_content_version=87ca0f9375a765c14c12f304978d9189; '
  },
  body: '{\n  "query": "mutation ApplyCoupon($cartId: String!, $code: String!) {\n  applyCouponToCart(input: { cart_id: $cartId, coupon_code: $code }) {\n    cart {\n      id\n    }\n  }\n}",\n  "operationName": "ApplyCoupon",\n  "variables": {\n    "cartId": "pWjwQcMmSWXptz69AVnrLIDOLIwE5VSc",\n    "code": "CLUB12"\n  }\n}'
};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));

  const fetch = require('node-fetch');

let url = 'https://qa.ziyou.com.br/graphql';

let options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'insomnia/10.3.0',
    Authorization: 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI2OWJiMDJmMTFmMGNlZDAwMDFiZDg0ZmEiLCJyb2xlcyI6W10sImlzcyI6InVzZXItc2VydmljZS1xYSIsImV4cCI6MTc3Mzg2NzI2NywiaWF0IjoxNzczODYzNjY3LCJ0ZW5hbnQiOiJzdG9yZSIsImVtYWlsIjoibmlsc29uLnNpbHZhKzM1MjM0NzgyMzUyQHppeW91LmNvbS5iciJ9.Bo_UwrdSvFqYBTqTIqELxS7nnXXPM46hPh3Gev4P-Ly0TjmmFB2rZZHkzaR7aRzKirNLfUE-foKg_JJg5_185zIB2W1Ng7gmOaGsN5kV-gPj5wmNbpITzeS8yf-NGufqYqI498n9DK-Z4Lc-WiouFXpm6WZi8AQ5y2xcjjjCtgvVj1iUyMAYRR7mm4V-LeEM6ToAYK3kgZV1-GiIg4zrtWIm4A4xvRnlVwQ1sSQTJ94n-FpwUltbAsHSd4sVwsuRwQ-ZPzAmtM-xZROc2PAMzqpzqtzyXr9rYoptrSO6aToMG4h6KrZlpcoZUHCVDS3q_5AIHnKGcYM9GgKfgogZ6Q',
    cookie: 'private_content_version=87ca0f9375a765c14c12f304978d9189; '
  },
  body: '{\n  "query": "mutation SetPaymentMethodOnCart($cartId: String!) {\n    setPaymentMethodOnCart(\n        input: {\n            cart_id: $cartId\n            payment_method: {\n                code: \"payment_service_free\"\n            }\n        }\n    ) {\n        cart {\n            distribution_center\n            email\n            id\n            scheduling_type\n            sale_mode\n            selected_payment_method {\n                code\n                vault\n            }\n        }\n    }\n}",\n  "operationName": "SetPaymentMethodOnCart",\n  "variables": {\n    "cartId": "pWjwQcMmSWXptz69AVnrLIDOLIwE5VSc"\n  }\n}'
};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));

  const fetch = require('node-fetch');

let url = 'https://qa.ziyou.com.br/graphql';

let options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'insomnia/10.3.0',
    Authorization: 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI2OWJiMDJmMTFmMGNlZDAwMDFiZDg0ZmEiLCJyb2xlcyI6W10sImlzcyI6InVzZXItc2VydmljZS1xYSIsImV4cCI6MTc3Mzg2NzI2NywiaWF0IjoxNzczODYzNjY3LCJ0ZW5hbnQiOiJzdG9yZSIsImVtYWlsIjoibmlsc29uLnNpbHZhKzM1MjM0NzgyMzUyQHppeW91LmNvbS5iciJ9.Bo_UwrdSvFqYBTqTIqELxS7nnXXPM46hPh3Gev4P-Ly0TjmmFB2rZZHkzaR7aRzKirNLfUE-foKg_JJg5_185zIB2W1Ng7gmOaGsN5kV-gPj5wmNbpITzeS8yf-NGufqYqI498n9DK-Z4Lc-WiouFXpm6WZi8AQ5y2xcjjjCtgvVj1iUyMAYRR7mm4V-LeEM6ToAYK3kgZV1-GiIg4zrtWIm4A4xvRnlVwQ1sSQTJ94n-FpwUltbAsHSd4sVwsuRwQ-ZPzAmtM-xZROc2PAMzqpzqtzyXr9rYoptrSO6aToMG4h6KrZlpcoZUHCVDS3q_5AIHnKGcYM9GgKfgogZ6Q',
    cookie: 'private_content_version=87ca0f9375a765c14c12f304978d9189; '
  },
  body: '{\n  "query": "mutation SetPaymentMethodOnCart($cartId: String!) {\n    setPaymentMethodOnCart(\n        input: {\n            cart_id: $cartId\n            payment_method: {\n                code: \"payment_service_free\"\n            }\n        }\n    ) {\n        cart {\n            distribution_center\n            email\n            id\n            scheduling_type\n            sale_mode\n            selected_payment_method {\n                code\n                vault\n            }\n        }\n    }\n}",\n  "operationName": "SetPaymentMethodOnCart",\n  "variables": {\n    "cartId": "pWjwQcMmSWXptz69AVnrLIDOLIwE5VSc"\n  }\n}'
};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));