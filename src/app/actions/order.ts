"use server";

import type { CartItem } from "@/types";
import { initializeFirebaseServer } from "@/firebase/server";
import { collection, addDoc, doc, runTransaction } from "firebase/firestore";

type OrderPayload = {
    customer: {
        name: string;
        whatsapp: string;
        address: {
            cep: string;
            street: string;
            number: string;
            complement: string;
            neighborhood: string;
            city: string;
            state: string;
        };
        deliveryMethod: string;
        paymentMethod: string;
    },
    items: CartItem[];
    total: number;
}

export async function placeOrderAction(payload: OrderPayload) {
    const { firestore } = initializeFirebaseServer();
    
    try {
        const orderData = {
            customerName: payload.customer.name,
            customerWhatsapp: payload.customer.whatsapp,
            deliveryAddress: {
                cep: payload.customer.address.cep,
                street: payload.customer.address.street,
                number: payload.customer.address.number,
                complement: payload.customer.address.complement,
                neighborhood: payload.customer.address.neighborhood,
                city: payload.customer.address.city,
                state: payload.customer.address.state,
            },
            deliveryMethod: payload.customer.deliveryMethod,
            paymentMethod: payload.customer.paymentMethod,
            totalAmount: payload.total,
            orderDate: new Date().toISOString(),
            items: payload.items.map(item => ({
                cupcakeId: item.cupcake.id,
                name: item.cupcake.name,
                quantity: item.quantity,
                price: item.cupcake.price,
            })),
        };
        
        // Use transaction to validate stock and update it atomically
        const orderId = await runTransaction(firestore, async (transaction) => {
            // First, read all cupcakes and validate stock (all reads must come first)
            const stockChecks = await Promise.all(
                payload.items.map(async (item) => {
                    const cupcakeRef = doc(firestore, 'cupcakes', item.cupcake.id);
                    const cupcakeDoc = await transaction.get(cupcakeRef);
                    
                    if (!cupcakeDoc.exists()) {
                        throw new Error(`Cupcake ${item.cupcake.name} não encontrado!`);
                    }
                    
                    const currentStock = cupcakeDoc.data()?.stock || 0;
                    const newStock = currentStock - item.quantity;
                    
                    if (newStock < 0) {
                        throw new Error(`Estoque insuficiente para ${item.cupcake.name}.`);
                    }
                    
                    return { ref: cupcakeRef, newStock };
                })
            );

            // Now perform all writes
            // Create order document
            const orderRef = doc(collection(firestore, 'orders'));
            transaction.set(orderRef, orderData);

            // Update stock for all cupcakes
            for (const { ref, newStock } of stockChecks) {
                transaction.update(ref, { stock: newStock });
            }

            return orderRef.id;
        });

        return { success: true, orderId };

    } catch (error) {
        console.error("Failed to place order:", error);
        throw new Error((error as Error).message || "Não foi possível processar o pedido.");
    }
}
