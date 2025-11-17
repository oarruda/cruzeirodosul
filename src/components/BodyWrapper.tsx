"use client";

import { useStoreSettings } from "@/hooks/use-store-settings";
import { useEffect, useState } from "react";

export default function BodyWrapper({ children }: { children: React.ReactNode }) {
  const { settings, loading } = useStoreSettings();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const bodyColor = settings.bodyColor || '#f8f9fa';
    const bodyTextColor = settings.bodyTextColor || '#000000';
    const bodyGradient = settings.bodyGradient;
    
    // Apply text color
    document.body.style.color = bodyTextColor;
    
    // Apply background (gradient takes priority over solid color)
    if (bodyGradient && bodyGradient.trim()) {
      document.body.style.background = bodyGradient;
      document.body.style.backgroundAttachment = 'fixed';
    } else {
      document.body.style.backgroundColor = bodyColor;
      document.body.style.backgroundImage = 'none';
      document.body.style.backgroundAttachment = 'initial';
    }
  }, [settings.bodyColor, settings.bodyTextColor, settings.bodyGradient, loading, mounted]);

  // Don't apply styles during SSR to avoid hydration mismatch
  return <>{children}</>;
}
