/**
 * Address API module.
 *
 * Provides the `createCustomerAddress` mutation.
 */

import { graphqlRequest } from "./graphql-client.js";

// ─── Types ─────────────────────────────────────────────────────

export interface CreateAddressInput {
    firstname: string;
    lastname: string;
    telephone: string;
    postcode: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    region: string;
    region_code: string;
    region_id: number;
    city: string;
    country_code: string;
}

export interface CreateAddressResult {
    createCustomerAddress: {
        id: number;
        street: string[];
    };
}

// ─── Mutation ──────────────────────────────────────────────────

const CREATE_ADDRESS_MUTATION = `
mutation CreateCustomerAddress(
    $firstname: String
    $lastname: String
    $telephone: String
    $postcode: String
    $street: String
    $number: String
    $complement: String
    $neighborhood: String
    $region: String
    $region_code: String
    $region_id: Int
    $city: String
    $country_code: CountryCodeEnum
) {
    createCustomerAddress(
        input: {
            firstname: $firstname
            lastname: $lastname
            telephone: $telephone
            postcode: $postcode
            street: [$street]
            number: $number
            complement: $complement
            neighborhood: $neighborhood
            region: {
                region: $region
                region_code: $region_code
                region_id: $region_id
            }
            city: $city
            country_code: $country_code
            default_billing: true
            default_shipping: true
        }
    ) {
        id
        street
    }
}
`;

// ─── Exported Function ─────────────────────────────────────────

/**
 * Creates a default billing/shipping address for the authenticated customer.
 *
 * @param token - Bearer token from generateCustomerToken
 * @param input - Address fields
 * @returns The created address id and street
 */
export async function createCustomerAddress(
    token: string,
    input: CreateAddressInput,
): Promise<CreateAddressResult["createCustomerAddress"]> {
    const data = await graphqlRequest<CreateAddressResult>(
        CREATE_ADDRESS_MUTATION,
        input as unknown as Record<string, unknown>,
        "CreateCustomerAddress",
        token,
    );
    return data.createCustomerAddress;
}
