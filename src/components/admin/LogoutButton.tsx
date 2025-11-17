"use client";

import { logout } from "@/app/actions/auth";
import { DropdownMenuItem } from "../ui/dropdown-menu";

export function LogoutButton() {
  return <DropdownMenuItem onClick={() => logout()}>Logout</DropdownMenuItem>;
}
