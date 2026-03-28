/**
 * Payment API module.
 *
 * Provides `setPaymentMethodOnCart` and `placeOrder` mutations.
 */

import { graphqlRequest } from "./graphql-client.js";

// ─── Types ─────────────────────────────────────────────────────

export interface SelectedPaymentMethod {
    code: string;
    vault?: string | null;
    installments?: number | null;
}

export interface SetPaymentMethodResult {
    setPaymentMethodOnCart: {
        cart: {
            distribution_center: string;
            email: string;
            id: string;
            scheduling_type: string;
            sale_mode: string;
            selected_payment_method: SelectedPaymentMethod;
        };
    };
}

export interface PlaceOrderResult {
    placeOrder: {
        order: {
            order_number: string;
        };
    };
}

// ─── Mutations ─────────────────────────────────────────────────

const SET_PAYMENT_METHOD_FREE_MUTATION = `
mutation SetPaymentMethodOnCart($cartId: String!) {
    setPaymentMethodOnCart(
        input: {
            cart_id: $cartId
            payment_method: {
                code: "payment_service_free"
            }
        }
    ) {
        cart {
            distribution_center
            email
            id
            scheduling_type
            sale_mode
            selected_payment_method {
                code
                vault
            }
        }
    }
}
`;

const SET_PAYMENT_METHOD_CREDIT_CARD_MUTATION = `
mutation SetPaymentMethodOnCart($cartId: String!, $vaultId: String!, $installments: Int) {
    setPaymentMethodOnCart(
        input: {
            cart_id: $cartId
            payment_method: {
                code: "payment_service_credit_card"
                vault: $vaultId
                installments: $installments
            }
        }
    ) {
        cart {
            distribution_center
            email
            id
            scheduling_type
            sale_mode
            selected_payment_method {
                code
                vault
                installments
            }
        }
    }
}
`;

const PLACE_ORDER_MUTATION = `
mutation PlaceOrder($cartId: String!) {
    placeOrder(input: { cart_id: $cartId }) {
        order {
            order_number
        }
    }
}
`;

// ─── Exported Functions ────────────────────────────────────────

/**
 * Sets the payment method on the cart to free (for subscription with coupon).
 *
 * @param token - Bearer token
 * @param cartId - Cart ID
 * @returns Cart data with selected payment method
 */
export async function setPaymentMethodOnCart(
    token: string,
    cartId: string,
): Promise<SetPaymentMethodResult["setPaymentMethodOnCart"]["cart"]> {
    const data = await graphqlRequest<SetPaymentMethodResult>(
        SET_PAYMENT_METHOD_FREE_MUTATION,
        { cartId },
        "SetPaymentMethodOnCart",
        token,
    );
    return data.setPaymentMethodOnCart.cart;
}

/**
 * Sets the payment method on the cart to credit card with vault.
 *
 * @param token - Bearer token
 * @param cartId - Cart ID
 * @param vaultId - Credit card vault ID from createCreditCardToken
 * @param installments - Number of installments (default: 1)
 * @returns Cart data with selected payment method
 */
export async function setPaymentMethodWithCreditCard(
    token: string,
    cartId: string,
    vaultId: string,
    installments: number = 1,
): Promise<SetPaymentMethodResult["setPaymentMethodOnCart"]["cart"]> {
    const data = await graphqlRequest<SetPaymentMethodResult>(
        SET_PAYMENT_METHOD_CREDIT_CARD_MUTATION,
        { cartId, vaultId, installments },
        "SetPaymentMethodOnCart",
        token,
    );
    return data.setPaymentMethodOnCart.cart;
}

/**
 * Places the order to finalize the subscription.
 *
 * @param token - Bearer token
 * @param cartId - Cart ID
 * @returns Order number
 */
export async function placeOrder(
    token: string,
    cartId: string,
): Promise<string> {
    const data = await graphqlRequest<PlaceOrderResult>(
        PLACE_ORDER_MUTATION,
        { cartId },
        "PlaceOrder",
        token,
    );
    return data.placeOrder.order.order_number;
}
