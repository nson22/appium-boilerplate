/**
 * API Tests: Club Subscription Checkout with Credit Card
 *
 * This test suite validates the credit card payment flow for Club subscriptions.
 * It uses the vault API to tokenize a credit card and then completes checkout.
 */

import "dotenv/config";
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

describe("Club Subscription Checkout", function () {
    this.timeout(30000); // Increase timeout for API calls

    let token: string;

    before(async function () {
        // Authenticate once before all tests
        token = await generateCustomerToken(TEST_EMAIL, TEST_PASSWORD);
    });

    it("should checkout Club subscription with credit card", async function () {
        try {
            // Step 1: Create address for the customer (skip if user already has addresses)
            // Note: In a real test, you might want to check if address exists first
            const address = await createCustomerAddress(token, TEST_ADDRESS);
            console.log("✅ Address created: ", address.id);

            // Step 2: Create empty cart
            const cartId = await createEmptyCart(token);
            console.log("✅ Cart created: ", cartId);

            // Step 3: Add Club subscription to cart
            const cart = await addProductsToCart(
                token,
                cartId,
                "club",
                1,
                "RENT",
            );
            console.log("✅ Club product added to cart: ", cart.id);

            // Step 4: Create credit card token (vault)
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

            console.log("✅ Credit card tokenized: ", vault.id);

            // Step 5: Set payment method with vault ID
            const paymentCart = await setPaymentMethodWithCreditCard(
                token,
                cartId,
                vault.id,
            );
            console.log(
                "✅ Payment method set: ",
                paymentCart.selected_payment_method.code,
            );

            // Step 6: Place order
            const orderNumber = await placeOrder(token, cartId);
            console.log("✅ Order placed: ", orderNumber);

            // Assertions
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (expect(orderNumber) as any).to.not.be.empty;
        } catch (error) {
            console.error("❌ Test failed:", error);
            throw error;
        }
    });

    it("should handle error when credit card is invalid", async function () {
        try {
            // Step 1: Create empty cart
            const cartId = await createEmptyCart(token);

            // Step 2: Add Club subscription to cart
            await addProductsToCart(token, cartId, "club", 1, "RENT");

            // Step 3: Try to create token with invalid card
            const customerData = getTestCustomerData(TEST_EMAIL);

            // Using an invalid card number (one digit short)
            let errorThrown = false;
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
            } catch (error) {
                errorThrown = true;
                console.log("✅ Error correctly thrown for invalid card");
            }

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (expect(errorThrown) as any).to.be.true;
        } catch (error) {
            console.error("❌ Test failed:", error);
            throw error;
        }
    });
});
