"use client";

import Link from "next/link";
import { CakeSlice } from "lucide-react";
import { useEffect, useState } from "react";
import { CartSheet } from "./CartSheet";

export default function Header() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <header className="bg-card/80 backdrop-blur-sm sticky top-0 z-40 border-b">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link href="/" className="flex items-center gap-2">
          <CakeSlice className="h-8 w-8 text-primary" />
          <span className="font-headline text-2xl font-bold text-primary">
            Rainbow Cupcakes
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Admin
          </Link>
          {isClient && <CartSheet />}
        </div>
      </div>
    </header>
  );
}
