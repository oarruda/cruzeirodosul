"use client";

import Link from "next/link";
import { CakeSlice } from "lucide-react";
import { CartSheet } from "./CartSheet";
import { useStoreSettings } from "@/hooks/use-store-settings";

export default function Header() {
  const { settings, loading } = useStoreSettings();

  const showLogo = settings.displayMode === 'logo' && settings.logoUrl;
  const showName = settings.displayMode === 'name';

  const textColor = settings.headerTextColor || '#ffffff';

  return (
    <header 
      className="backdrop-blur-sm sticky top-0 z-40 border-b"
      style={{ backgroundColor: settings.headerColor || '#ffffff' }}
    >
      <div className="container mx-auto flex items-center justify-center h-16 px-4 relative">
        <Link href="/" className="flex items-center gap-2">
          {showLogo ? (
            <img 
              src={settings.logoUrl} 
              alt={settings.storeName}
              className="h-12 w-auto max-w-[200px] object-contain"
              onError={(e) => {
                console.error('Erro ao carregar logo:', settings.logoUrl);
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : showName ? (
            <>
              <CakeSlice className="h-8 w-8" style={{ color: textColor }} />
              <span className="font-headline text-2xl font-bold uppercase" style={{ color: textColor }}>
                {loading ? "Cupcakes Lisboa" : settings.storeName}
              </span>
            </>
          ) : (
            <>
              <CakeSlice className="h-8 w-8" style={{ color: textColor }} />
              <span className="font-headline text-2xl font-bold uppercase" style={{ color: textColor }}>
                {loading ? "Cupcakes Lisboa" : settings.storeName}
              </span>
            </>
          )}
        </Link>
        
        <div className="absolute right-4">
          <CartSheet />
        </div>
      </div>
    </header>
  );
}
