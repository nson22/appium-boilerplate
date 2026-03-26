/**
 * User Provisioning Orchestrator.
 *
 * Chains all GraphQL mutations needed to create a new user
 * with an active subscription (Club) in the ZiYou QA environment.
 *
 * Sequence:
 *   1. createCustomer     → Create the account
 *   2. generateCustomerToken → Get Bearer token
 *   3. createCustomerAddress → Add default billing/shipping address
 *   4. createEmptyCart     → Get a cart ID
 *   5. addProductsToCart   → Add the "club" subscription SKU
 *   6. applyCouponToCart   → Apply "CLUB12" coupon (free subscription)
 *   7. setPaymentMethodOnCart → Set payment to "payment_service_free"
 *   8. placeOrder          → Finalize the order and activate subscription
 */

import { cpf } from "cpf-cnpj-validator";
import { createCustomer, generateCustomerToken } from "./customer.api.js";
import { createCustomerAddress } from "./address.api.js";
import {
    createEmptyCart,
    addProductsToCart,
    applyCouponToCart,
} from "./cart.api.js";
import { setPaymentMethodOnCart, placeOrder } from "./payment.api.js";

// ─── Types ─────────────────────────────────────────────────────

export interface ProvisionedUser {
    email: string;
    password: string;
    firstname: string;
    lastname: string;
    documentNumber: string;
    token: string;
    orderNumber: string;
}

export interface ProvisionOptions {
    /** CPF document number (used to generate unique email) */
    documentNumber: string;
    /** First name (default: env API_NEW_USER_FIRSTNAME || "Test") */
    firstname?: string;
    /** Last name (default: env API_NEW_USER_LASTNAME || "Automation") */
    lastname?: string;
    /** Password (default: env API_NEW_USER_PASSWORD || "test123") */
    password?: string;
    /** Phone number (default: env API_NEW_USER_PHONE || "92993012809") */
    phoneNumber?: string;
    /** Document type (default: env API_NEW_USER_DOC_TYPE || "CPF") */
    documentType?: string;
    /** Gender (default: env API_NEW_USER_GENDER || 4) */
    gender?: number;
    /** Date of birth (default: env API_NEW_USER_DOB || "2000-01-01") */
    dateOfBirth?: string;
}

// ─── Helpers ───────────────────────────────────────────────────

/**
 * Generates a unique email using the pattern: `nilson.silva+{cpf}@ziyou.com.br`.
 */
function buildEmail(documentNumber: string): string {
    return `nilson.silva+${documentNumber}@ziyou.com.br`;
}

/**
 * Generates a valid random CPF using the cpf-cnpj-validator library.
 *
 * @returns A valid 11-digit CPF string (without formatting)
 */
export function generateValidCpf(): string {
    return cpf.generate(false);
}

// ─── Main Orchestrator ─────────────────────────────────────────

/**
 * Provisions a new user with an active subscription.
 *
 * Creates the account, authenticates, adds address, subscribes to Club plan,
 * applies free coupon, sets payment method, and places the order.
 *
 * @param options - Provisioning options (at minimum `documentNumber`)
 * @returns The provisioned user's credentials and metadata
 *
 * @example
 * ```ts
 * const user = await provisionNewUser({
 *     documentNumber: generateRandomCpf(),
 * });
 * // user.email → "test.automation+12345678901@ziyou.com.br"
 * // user.password → "test123"
 * ```
 */
export async function provisionNewUser(
    options: ProvisionOptions,
): Promise<ProvisionedUser> {
    const firstname = "Test";
    const lastname = "Automation";
    const password = "test123";
    const phoneNumber = "92993012809";
    const documentType = "CPF";
    const gender = 4;
    const dateOfBirth = "2000-01-01";
    const tenant = "ziyou";
    const subscriptionSku = "club";
    const couponCode = "CLUB12";

    const email = buildEmail(options.documentNumber);

    console.log(`[Provisioning] Creating customer: ${email}`);

    // 1. Create customer account
    await createCustomer({
        email,
        password,
        firstname,
        lastname,
        gender,
        date_of_birth: dateOfBirth,
        documentNumber: options.documentNumber,
        documentType,
        phoneNumber,
        tenant,
    });
    console.log(`[Provisioning] Customer created: ${email}`);

    // 2. Generate authentication token
    const token = await generateCustomerToken(email, password);
    console.log(`[Provisioning] Token generated for: ${email}`);

    // 3. Create default address
    await createCustomerAddress(token, {
        firstname,
        lastname,
        telephone: phoneNumber,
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
    console.log(`[Provisioning] Address created for: ${email}`);

    // 4. Create empty cart
    const cartId = await createEmptyCart(token);
    console.log(`[Provisioning] Cart created: ${cartId}`);

    // 5. Add subscription product to cart
    await addProductsToCart(token, cartId, subscriptionSku);
    console.log(`[Provisioning] Product "${subscriptionSku}" added to cart`);

    // 6. Apply coupon
    await applyCouponToCart(token, cartId, couponCode);
    console.log(`[Provisioning] Coupon "${couponCode}" applied`);

    // 7. Set payment method
    await setPaymentMethodOnCart(token, cartId);
    console.log(`[Provisioning] Payment method set`);

    // 8. Place order
    const orderNumber = await placeOrder(token, cartId);
    console.log(
        `[Provisioning] Order placed: ${orderNumber} — User ${email} is now active`,
    );

    return {
        email,
        password,
        firstname,
        lastname,
        documentNumber: options.documentNumber,
        token,
        orderNumber,
    };
}
