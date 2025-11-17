"use server";

import { addDoc, collection, doc, runTransaction } from "firebase/firestore";
import { getSdks } from "@/firebase";
import type { CartItem } from "@/types";
import { initializeFirebase } from "@/firebase";
import { errorEmitter, FirestorePermissionError } from "@/firebase";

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
        const orderData = {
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
        };
        
        const orderRef = await addDoc(collection(firestore, 'orders'), orderData)
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: 'orders',
                operation: 'create',
                requestResourceData: orderData
            });
            errorEmitter.emit('permission-error', permissionError);
            // Re-throw to be caught by the outer try-catch
            throw permissionError;
        });

        // Reduce stock
        await runTransaction(firestore, async (transaction) => {
            for (const item of payload.items) {
                const cupcakeRef = doc(firestore, 'cupcakes', item.cupcake.id);
                const cupcakeDoc = await transaction.get(cupcakeRef);
                if (!cupcakeDoc.exists()) {
                    throw new Error(`Cupcake ${item.cupcake.name} not found!`);
                }
                const newStock = cupcakeDoc.data().stockQuantity - item.quantity;
                if (newStock < 0) {
                    throw new Error(`Not enough stock for ${item.cupcake.name}.`);
                }
                transaction.update(cupcakeRef, { stockQuantity: newStock });
            }
        });

        return { success: true, orderId: orderRef.id };

    } catch (error) {
        console.error("Failed to place order:", error);
        // Ensure we re-throw a generic error to the client
        if (error instanceof FirestorePermissionError) {
             throw new Error("You don't have permission to place an order.");
        }
        throw new Error((error as Error).message || "Could not place order.");
    }
}
