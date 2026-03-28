/**
 * Vault API module.
 *
 * Provides `createCreditCardToken` mutation for payment methods.
 */

import { graphqlRequest } from "./graphql-client.js";

// ─── Types ─────────────────────────────────────────────────────

export interface CustomerAddressInput {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
}

export interface CustomerInput {
    email: string;
    firstName: string;
    lastName: string;
    documentNumber: string;
    documentType: string;
    phone: string;
    address: CustomerAddressInput;
}

export interface CreateTokenInput {
    number: string;
    holder: string;
    expirationDate: string; // MM/YYYY
    securityCode: string;
    issuer: string;
    isDefault: boolean;
    validation: string;
    customer: CustomerInput;
}

export interface CreditCardVault {
    id: string;
    ownerId: string;
    status: string;
    issuer: string;
    lastFour: string;
    holder: string;
    expirationDate: string;
    isDefault: boolean;
    createdAt: string;
}

export interface CreateTokenResult {
    createCreditCardToken: {
        edge: CreditCardVault;
        errors: Array<{ message: string }>;
    };
}

// ─── Mutation ──────────────────────────────────────────────────

const CREATE_CREDIT_CARD_TOKEN_MUTATION = `
mutation CreateCreditCardToken(
    $number: String!
    $holder: String!
    $expirationDate: String!
    $securityCode: String!
    $issuer: String!
    $isDefault: Boolean!
    $validation: String!
    $customer: CustomerInput!
) {
    createCreditCardToken(input: {
        number: $number
        holder: $holder
        expirationDate: $expirationDate
        securityCode: $securityCode
        issuer: $issuer
        isDefault: $isDefault
        validation: $validation
        customer: $customer
    }) {
        edge {
            id
            ownerId
            status
            issuer
            lastFour
            holder
            expirationDate
            isDefault
            createdAt
        }
        errors {
            message
        }
    }
}
`;

// ─── Exported Function ─────────────────────────────────────────

/**
 * Creates a credit card token (vault) for the authenticated customer.
 *
 * @param token - Bearer token from generateCustomerToken
 * @param input - Credit card and customer information
 * @returns The created vault data with ID
 * @throws Error if the request fails or GraphQL returns errors
 */
export async function createCreditCardToken(
    token: string,
    input: CreateTokenInput,
): Promise<CreditCardVault> {
    const data = await graphqlRequest<CreateTokenResult>(
        CREATE_CREDIT_CARD_TOKEN_MUTATION,
        input as unknown as Record<string, unknown>,
        "CreateCreditCardToken",
        token,
    );

    // Check for errors in the response
    if (
        data.createCreditCardToken.errors &&
        data.createCreditCardToken.errors.length > 0
    ) {
        const messages = data.createCreditCardToken.errors
            .map((e) => e.message)
            .join("; ");
        throw new Error(`Error creating credit card token: ${messages}`);
    }

    return data.createCreditCardToken.edge;
}

/**
 * Test credit card data for QA environment
 */
export const TEST_CREDIT_CARD = {
    number: "4444444444444448",
    holder: "Test Automation",
    expirationDate: "12/2040",
    securityCode: "123",
    issuer: "Visa",
};
