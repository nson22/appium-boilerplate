/**
 * Payment API module.
 *
 * Provides `setPaymentMethodOnCart` and `placeOrder` mutations.
 */

import { graphqlRequest } from "./graphql-client.js";

// ─── Types ─────────────────────────────────────────────────────

export interface SetPaymentMethodResult {
    setPaymentMethodOnCart: {
        cart: {
            distribution_center: string;
            email: string;
            id: string;
            scheduling_type: string;
            sale_mode: string;
            selected_payment_method: {
                code: string;
                vault: boolean | null;
            };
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

const SET_PAYMENT_METHOD_MUTATION = `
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
        SET_PAYMENT_METHOD_MUTATION,
        { cartId },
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
