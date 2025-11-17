"use client";

import { useStoreSettings } from "@/hooks/use-store-settings";

export default function Footer() {
  const { settings, loading } = useStoreSettings();

  const formatCNPJ = (cnpj: string) => {
    // Remove non-digits
    const cleaned = cnpj.replace(/\D/g, '');
    
    // Format as XX.XXX.XXX/XXXX-XX
    if (cleaned.length === 14) {
      return cleaned.replace(
        /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
        '$1.$2.$3/$4-$5'
      );
    }
    
    return cnpj;
  };

  if (loading) {
    return (
      <footer 
        className="backdrop-blur-sm border-t mt-auto"
        style={{ backgroundColor: settings.footerColor || '#1a1a1a' }}
      >
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <p>Carregando...</p>
          </div>
        </div>
      </footer>
    );
  }

  // Não mostrar footer se não houver conteúdo configurado
  if (!settings.cnpj && !settings.footerText) {
    return null;
  }

  const textColor = settings.footerTextColor || '#000000';

  return (
    <footer 
      className="backdrop-blur-sm border-t mt-auto"
      style={{ backgroundColor: settings.footerColor || '#1a1a1a' }}
    >
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col items-center justify-center gap-3 text-sm capitalize" style={{ color: textColor }}>
          {settings.footerText && (
            <p className="text-center max-w-2xl">
              {settings.footerText}
            </p>
          )}
          
          {settings.cnpj && (
            <p>
              CNPJ: {formatCNPJ(settings.cnpj)}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
