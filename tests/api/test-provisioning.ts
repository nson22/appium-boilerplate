/**
 * Standalone script to test the provisioning API flow step by step.
 * Run with: npx ts-node --esm tests/api/test-provisioning.ts
 */
import dotenv from "dotenv";
dotenv.config({ override: true });
import { cpf } from "cpf-cnpj-validator";
import { createCustomer, generateCustomerToken } from "./customer.api.js";
import { createCustomerAddress } from "./address.api.js";
import {
    createEmptyCart,
    addProductsToCart,
    applyCouponToCart,
} from "./cart.api.js";
import { setPaymentMethodOnCart, placeOrder } from "./payment.api.js";

const documentNumber = cpf.generate(false);
const email = `nilson.silva+${documentNumber}@ziyou.com.br`;
const password = "test123";

async function run() {
    console.log(
        `API_GRAPHQL_URL env: ${process.env.API_GRAPHQL_URL || "(not set, using default)"}`,
    );
    console.log(`\n=== Step 1: createCustomer ===`);
    console.log(`Email: ${email}`);
    console.log(`CPF: ${documentNumber}`);
    try {
        const customer = await createCustomer({
            email,
            password,
            firstname: "Test",
            lastname: "Automation",
            gender: 4,
            date_of_birth: "2000-01-01",
            documentNumber,
            documentType: "CPF",
            phoneNumber: "92993012809",
            tenant: "ziyou",
        });
        console.log("✅ Customer created:", JSON.stringify(customer, null, 2));
    } catch (err) {
        console.error("❌ Step 1 failed:", err);
        return;
    }

    console.log(`\n=== Step 2: generateCustomerToken ===`);
    let token: string;
    try {
        token = await generateCustomerToken(email, password);
        console.log("✅ Token:", token.substring(0, 50) + "...");
    } catch (err) {
        console.error("❌ Step 2 failed:", err);
        return;
    }

    console.log(`\n=== Step 3: createCustomerAddress ===`);
    try {
        const address = await createCustomerAddress(token, {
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
        });
        console.log("✅ Address created:", JSON.stringify(address, null, 2));
    } catch (err) {
        console.error("❌ Step 3 failed:", err);
        return;
    }

    console.log(`\n=== Step 4: createEmptyCart ===`);
    let cartId: string;
    try {
        cartId = await createEmptyCart(token);
        console.log("✅ Cart ID:", cartId);
    } catch (err) {
        console.error("❌ Step 4 failed:", err);
        return;
    }

    console.log(`\n=== Step 5: addProductsToCart ===`);
    try {
        const cart = await addProductsToCart(token, cartId, "club");
        console.log("✅ Product added:", JSON.stringify(cart, null, 2));
    } catch (err) {
        console.error("❌ Step 5 failed:", err);
        return;
    }

    console.log(`\n=== Step 6: applyCouponToCart ===`);
    try {
        const appliedCartId = await applyCouponToCart(token, cartId, "CLUB12");
        console.log("✅ Coupon applied, cart:", appliedCartId);
    } catch (err) {
        console.error("❌ Step 6 failed:", err);
        return;
    }

    console.log(`\n=== Step 7: setPaymentMethodOnCart ===`);
    try {
        const paymentCart = await setPaymentMethodOnCart(token, cartId);
        console.log("✅ Payment set:", JSON.stringify(paymentCart, null, 2));
    } catch (err) {
        console.error("❌ Step 7 failed:", err);
        return;
    }

    console.log(`\n=== Step 8: placeOrder ===`);
    try {
        const orderNumber = await placeOrder(token, cartId);
        console.log("✅ Order placed:", orderNumber);
    } catch (err) {
        console.error("❌ Step 8 failed:", err);
        return;
    }

    console.log(`\n✅✅✅ ALL STEPS PASSED ✅✅✅`);
    console.log(`User: ${email} / ${password}`);
}

run().catch(console.error);
