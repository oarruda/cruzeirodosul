"use server";

import { addDoc, collection, doc, runTransaction } from "firebase/firestore";
import { getSdks } from "@/firebase";
import type { CartItem } from "@/types";
import { initializeFirebase } from "@/firebase";

type OrderPayload = {
    customer: {
        name: string;
        email: string;
    },
    items: CartItem[];
    total: number;
}

export async function placeOrderAction(payload: OrderPayload) {
    const { firestore } = initializeFirebase();
    try {
        const orderRef = await addDoc(collection(firestore, 'orders'), {
            customerName: payload.customer.name,
            customerEmail: payload.customer.email,
            totalAmount: payload.total,
            orderDate: new Date().toISOString(),
            items: payload.items.map(item => ({
                cupcakeId: item.cupcake.id,
                name: item.cupcake.name,
                quantity: item.quantity,
                price: item.cupcake.price,
            })),
        });

        // Reduce stock
        await runTransaction(firestore, async (transaction) => {
            for (const item of payload.items) {
                const cupcakeRef = doc(firestore, 'cupcakes', item.cupcake.id);
                const cupcakeDoc = await transaction.get(cupcakeRef);
                if (!cupcakeDoc.exists()) {
                    throw `Cupcake ${item.cupcake.name} not found!`;
                }
                const newStock = cupcakeDoc.data().stock - item.quantity;
                if (newStock < 0) {
                    throw `Not enough stock for ${item.cupcake.name}.`;
                }
                transaction.update(cupcakeRef, { stock: newStock });
            }
        });

        return { success: true, orderId: orderRef.id };

    } catch (error) {
        console.error("Failed to place order:", error);
        throw new Error("Could not place order.");
    }
}
