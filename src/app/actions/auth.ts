"use server";

import { createSession, deleteSession } from "@/lib/auth";
import { redirect } from "next/navigation";

// Hardcoded admin credentials for demonstration
const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "password123";

export async function login(credentials: { email?: string; password?: string; }) {
  if (credentials.email === ADMIN_EMAIL && credentials.password === ADMIN_PASSWORD) {
    await createSession(ADMIN_EMAIL);
    return { success: true };
  }
  return { success: false, error: "Invalid email or password." };
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}
