"use server";

import { addCupcake, deleteCupcake, updateCupcake } from "@/lib/mock-data";
import type { Cupcake } from "@/types";
import { revalidatePath } from "next/cache";

export async function addCupcakeAction(cupcakeData: Omit<Cupcake, 'id'>) {
    try {
        await addCupcake(cupcakeData);
        revalidatePath("/admin");
    } catch (error) {
        console.error("Failed to add cupcake:", error);
        throw new Error("Could not add cupcake.");
    }
}

export async function updateCupcakeAction(id: string, updates: Partial<Cupcake>) {
    try {
        await updateCupcake(id, updates);
        revalidatePath("/admin");
    } catch (error) {
        console.error("Failed to update cupcake:", error);
        throw new Error("Could not update cupcake.");
    }
}

export async function deleteCupcakeAction(id: string) {
    try {
        await deleteCupcake(id);
        revalidatePath("/admin");
    } catch (error) {
        console.error("Failed to delete cupcake:", error);
        throw new Error("Could not delete cupcake.");
    }
}
