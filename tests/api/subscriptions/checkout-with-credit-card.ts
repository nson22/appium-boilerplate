/**
 * Standalone script to test the Club subscription checkout flow with credit card.
 * Run with: npx ts-node --esm tests/api/subscriptions/checkout-with-credit-card.ts
 */
import dotenv from "dotenv";
dotenv.config({ override: true });
import { generateCustomerToken } from "../customer.api.js";
import { createCustomerAddress } from "../address.api.js";
import { createEmptyCart, addProductsToCart } from "../cart.api.js";
import { createCreditCardToken, TEST_CREDIT_CARD } from "../vault.api.js";
import { setPaymentMethodWithCreditCard, placeOrder } from "../payment.api.js";
import { cpf } from "cpf-cnpj-validator";

// Test credentials (you can override these with .env variables)
const TEST_EMAIL = process.env.TEST_USER_EMAIL || "jakeline.galan@ziyou.com.br";
const TEST_PASSWORD = process.env.TEST_USER_PASSWORD || "test123";

// Test data for address (if needed)
const TEST_ADDRESS = {
    firstname: "Test",
    lastname: "Automation",
    telephone: "92993012809",
    postcode: "01001001",
    street: "Praça da Sé",
    number: "01",
    neighborhood: "Sé",
    region: "São Paulo",
    region_code: "SP",
    region_id: 508,
    city: "São Paulo",
    country_code: "BR",
};

// Test data for credit card customer information
const getTestCustomerData = (email: string) => ({
    email,
    firstName: "Test",
    lastName: "Automation",
    documentNumber: cpf.generate(false), // Random valid CPF
    documentType: "CPF",
    phone: "11995399337",
    address: {
        street: "Praça da Sé",
        number: "01",
        complement: "",
        neighborhood: "Sé",
        city: "São Paulo",
        state: "SP",
        postalCode: "01001001",
        country: "BR",
    },
});

async function checkoutClubWithCreditCard() {
    console.log(
        `API_GRAPHQL_URL env: ${process.env.API_GRAPHQL_URL || "(not set, using default)"}`,
    );

    console.log(`\n=== Step 1: Login (generateCustomerToken) ===`);
    console.log(`Email: ${TEST_EMAIL}`);
    let token: string;
    try {
        token = await generateCustomerToken(TEST_EMAIL, TEST_PASSWORD);
        console.log("✅ Token generated:", token.substring(0, 50) + "...");
    } catch (err) {
        console.error("❌ Step 1 failed:", err);
        return;
    }

    console.log(`\n=== Step 2: createCustomerAddress ===`);
    try {
        const address = await createCustomerAddress(token, TEST_ADDRESS);
        console.log("✅ Address created:", JSON.stringify(address, null, 2));
    } catch (err) {
        console.error(
            "❌ Step 2 failed (address might already exist, continuing):",
            err,
        );
    }

    console.log(`\n=== Step 3: createEmptyCart ===`);
    let cartId: string;
    try {
        cartId = await createEmptyCart(token);
        console.log("✅ Cart created:", cartId);
    } catch (err) {
        console.error("❌ Step 3 failed:", err);
        return;
    }

    console.log(`\n=== Step 4: addProductsToCart ===`);
    try {
        const cart = await addProductsToCart(token, cartId, "club", 1, "RENT");
        console.log("✅ Product added:", JSON.stringify(cart, null, 2));
    } catch (err) {
        console.error("❌ Step 4 failed:", err);
        return;
    }

    console.log(`\n=== Step 5: createCreditCardToken ===`);
    let vaultId: string;
    try {
        const customerData = getTestCustomerData(TEST_EMAIL);

        const vault = await createCreditCardToken(token, {
            number: TEST_CREDIT_CARD.number,
            holder: TEST_CREDIT_CARD.holder,
            expirationDate: TEST_CREDIT_CARD.expirationDate,
            securityCode: TEST_CREDIT_CARD.securityCode,
            issuer: TEST_CREDIT_CARD.issuer,
            isDefault: false,
            validation: "SIMPLE",
            customer: customerData,
        });

        vaultId = vault.id;
        console.log("✅ Credit card tokenized:", vaultId);
    } catch (err) {
        console.error("❌ Step 5 failed:", err);
        return;
    }

    console.log(`\n=== Step 6: setPaymentMethodWithCreditCard ===`);
    try {
        const paymentCart = await setPaymentMethodWithCreditCard(
            token,
            cartId,
            vaultId,
        );
        console.log(
            "✅ Payment method set:",
            JSON.stringify(paymentCart.selected_payment_method, null, 2),
        );
    } catch (err) {
        console.error("❌ Step 6 failed:", err);
        return;
    }

    console.log(`\n=== Step 7: placeOrder ===`);
    try {
        const orderNumber = await placeOrder(token, cartId);
        console.log("✅ Order placed:", orderNumber);
    } catch (err) {
        console.error("❌ Step 7 failed:", err);
        return;
    }

    console.log(`\n✅✅✅ CHECKOUT COMPLETED SUCCESSFULLY ✅✅✅`);
    console.log(`Club order placed using credit card payment.`);
}

async function testInvalidCardError() {
    console.log(`\n\n=== TEST INVALID CARD ERROR ===`);

    let token: string;
    try {
        token = await generateCustomerToken(TEST_EMAIL, TEST_PASSWORD);
        console.log("✅ Token generated");

        const customerData = getTestCustomerData(TEST_EMAIL);

        console.log("Attempting to create token with invalid card number...");
        try {
            await createCreditCardToken(token, {
                number: "444444444444444", // Invalid - too short
                holder: TEST_CREDIT_CARD.holder,
                expirationDate: TEST_CREDIT_CARD.expirationDate,
                securityCode: TEST_CREDIT_CARD.securityCode,
                issuer: TEST_CREDIT_CARD.issuer,
                isDefault: false,
                validation: "SIMPLE",
                customer: customerData,
            });
            console.error("❌ FAIL: Expected error but none was thrown");
        } catch (error) {
            console.log(
                "✅ PASS: Error correctly thrown for invalid card:",
                error,
            );
        }
    } catch (err) {
        console.error("❌ Authentication failed:", err);
    }
}

// Run both tests
async function run() {
    await checkoutClubWithCreditCard();
    await testInvalidCardError();
}

run().catch(console.error);
