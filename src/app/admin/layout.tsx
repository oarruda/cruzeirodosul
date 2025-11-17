"use client";

import AdminHeader from "@/components/admin/AdminHeader";
import { useUser } from "@/firebase";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { LogIn } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isUserLoading && !user && !pathname?.startsWith("/admin/login")) {
      router.push("/admin/login");
    }
  }, [user, isUserLoading, router, pathname]);

  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <LogIn className="h-8 w-8 animate-pulse" />
      </div>
    );
  }

  // If no user, allow the login page to render so the form is visible.
  if (!user) {
    if (pathname?.startsWith("/admin/login")) {
      return <>{children}</>;
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <AdminHeader user={user} />
      <main className="container mx-auto p-4 sm:p-8">{children}</main>
    </div>
  );
}
