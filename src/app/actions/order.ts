"use server";

import { placeOrder } from "@/lib/mock-data";
import type { CartItem } from "@/types";

type OrderPayload = {
    customer: {
        name: string;
        email: string;
    },
    items: CartItem[];
    total: number;
}

export async function placeOrderAction(payload: OrderPayload) {
    try {
        await placeOrder(payload);
    } catch (error) {
        console.error("Failed to place order:", error);
        throw new Error("Could not place order.");
    }
}
