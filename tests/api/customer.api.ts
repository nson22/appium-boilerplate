/**
 * Customer API module.
 *
 * Provides `createCustomer` and `generateCustomerToken` mutations
 * against the ZiYou QA GraphQL endpoint.
 */

import { graphqlRequest } from "./graphql-client.js";

// ─── Types ─────────────────────────────────────────────────────

export interface CreateCustomerInput {
    email: string;
    password: string;
    firstname: string;
    lastname: string;
    gender?: number;
    date_of_birth?: string;
    documentNumber: string;
    documentType: string;
    phoneNumber: string;
    tenant: string;
}

export interface CreateCustomerResult {
    createCustomer: {
        customer: {
            documentNumber: string;
            email: string;
            phoneNumber: string;
        };
    };
}

export interface GenerateTokenResult {
    generateCustomerToken: {
        token: string;
    };
}

// ─── Mutations ─────────────────────────────────────────────────

const CREATE_CUSTOMER_MUTATION = `
mutation createCustomer(
    $email: String!
    $password: String!
    $firstname: String!
    $lastname: String!
    $gender: Int
    $date_of_birth: String
    $documentNumber: String!
    $documentType: String!
    $phoneNumber: String!
    $tenant: String!
) {
    createCustomer(
        input: {
            email: $email
            password: $password
            firstname: $firstname
            lastname: $lastname
            gender: $gender
            date_of_birth: $date_of_birth
            documentNumber: $documentNumber
            documentType: $documentType
            phoneNumber: $phoneNumber
            tenant: $tenant
        }
    ) {
        customer {
            documentNumber
            email
            phoneNumber
        }
    }
}
`;

const GENERATE_TOKEN_MUTATION = `
mutation GenerateCustomerToken($email: String!, $password: String!) {
    generateCustomerToken(email: $email, password: $password) {
        token
    }
}
`;

// ─── Exported Functions ────────────────────────────────────────

/**
 * Creates a new customer account.
 *
 * @param input - Customer creation fields
 * @returns The created customer data (email, documentNumber, phoneNumber)
 */
export async function createCustomer(
    input: CreateCustomerInput,
): Promise<CreateCustomerResult["createCustomer"]["customer"]> {
    const data = await graphqlRequest<CreateCustomerResult>(
        CREATE_CUSTOMER_MUTATION,
        input as unknown as Record<string, unknown>,
        "createCustomer",
    );
    return data.createCustomer.customer;
}

/**
 * Generates an authentication token for a customer.
 *
 * @param email - Customer email
 * @param password - Customer password
 * @returns Bearer token string
 */
export async function generateCustomerToken(
    email: string,
    password: string,
): Promise<string> {
    const data = await graphqlRequest<GenerateTokenResult>(
        GENERATE_TOKEN_MUTATION,
        { email, password },
        "GenerateCustomerToken",
    );
    return data.generateCustomerToken.token;
}
