/**
 * Cart API module.
 *
 * Provides `createEmptyCart`, `addProductsToCart`, and `applyCouponToCart` mutations.
 */

import { graphqlRequest } from "./graphql-client.js";

// ─── Types ─────────────────────────────────────────────────────

export interface AddProductsToCartResult {
    addProductsToCart: {
        cart: {
            id: string;
            sale_mode: string;
            items: Array<{
                id: string;
                quantity: number;
                prices: {
                    price: { value: number };
                };
                product: {
                    sku: string;
                    stock_status: string;
                };
            }>;
        };
    };
}

export interface ApplyCouponResult {
    applyCouponToCart: {
        cart: {
            id: string;
        };
    };
}

export interface CreateEmptyCartResult {
    createEmptyCart: string;
}

// ─── Mutations ─────────────────────────────────────────────────

const CREATE_EMPTY_CART_MUTATION = `
mutation CreateEmptyCart {
    createEmptyCart
}
`;

const ADD_PRODUCTS_TO_CART_MUTATION = `
mutation AddProductsToCart(
    $cartId: String!
    $mode: SaleModeEnum!
    $quantity: Float!
    $sku: String!
) {
    addProductsToCart(
        cartId: $cartId
        items: [{ data: { quantity: $quantity, sku: $sku } }]
        mode: $mode
        reset: true
    ) {
        cart {
            id
            sale_mode
            items {
                id
                quantity
                prices {
                    price {
                        value
                    }
                }
                product {
                    sku
                    stock_status
                }
            }
        }
    }
}
`;

const APPLY_COUPON_MUTATION = `
mutation ApplyCoupon($cartId: String!, $code: String!) {
    applyCouponToCart(input: { cart_id: $cartId, coupon_code: $code }) {
        cart {
            id
        }
    }
}
`;

// ─── Exported Functions ────────────────────────────────────────

/**
 * Creates an empty cart for the authenticated customer.
 *
 * @param token - Bearer token
 * @returns The new cart ID
 */
export async function createEmptyCart(token: string): Promise<string> {
    const data = await graphqlRequest<CreateEmptyCartResult>(
        CREATE_EMPTY_CART_MUTATION,
        {},
        "CreateEmptyCart",
        token,
    );
    return data.createEmptyCart;
}

/**
 * Adds a product to the cart.
 *
 * @param token - Bearer token
 * @param cartId - Cart ID from createEmptyCart
 * @param sku - Product SKU (default: "club")
 * @param quantity - Quantity (default: 1)
 * @param mode - Sale mode (default: "RENT")
 * @returns Cart data with items
 */
export async function addProductsToCart(
    token: string,
    cartId: string,
    sku: string = "club",
    quantity: number = 1,
    mode: string = "RENT",
): Promise<AddProductsToCartResult["addProductsToCart"]["cart"]> {
    const data = await graphqlRequest<AddProductsToCartResult>(
        ADD_PRODUCTS_TO_CART_MUTATION,
        { cartId, mode, quantity, sku },
        "AddProductsToCart",
        token,
    );
    return data.addProductsToCart.cart;
}

/**
 * Applies a coupon code to the cart.
 *
 * @param token - Bearer token
 * @param cartId - Cart ID
 * @param code - Coupon code (default: "CLUB12")
 * @returns Cart ID confirmation
 */
export async function applyCouponToCart(
    token: string,
    cartId: string,
    code: string = "CLUB12",
): Promise<string> {
    const data = await graphqlRequest<ApplyCouponResult>(
        APPLY_COUPON_MUTATION,
        { cartId, code },
        "ApplyCoupon",
        token,
    );
    return data.applyCouponToCart.cart.id;
}
