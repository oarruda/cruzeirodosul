import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { useFirebase } from "@/firebase";

export type StoreSettings = {
  storeName: string;
  logoUrl: string;
  whatsappNumber: string;
  cnpj: string;
  footerText: string;
  displayMode: 'logo' | 'name';
  headerColor: string;
  bodyColor: string;
  footerColor: string;
  headerTextColor: string;
  bodyTextColor: string;
  footerTextColor: string;
  bodyGradient: string;
  gradientColor1: string;
  gradientColor2: string;
  cartButtonColor: string;
  buttonColor: string;
  homeTitle: string;
  homeSubtitle: string;
};

const defaultSettings: StoreSettings = {
  storeName: "Cupcakes Lisboa",
  logoUrl: "",
  whatsappNumber: "5511994778554",
  cnpj: "",
  footerText: "",
  displayMode: "name",
  headerColor: "#ffffff",
  bodyColor: "#f8f9fa",
  footerColor: "#1a1a1a",
  headerTextColor: "#ffffff",
  bodyTextColor: "#000000",
  footerTextColor: "#000000",
  bodyGradient: "",
  gradientColor1: "#667eea",
  gradientColor2: "#764ba2",
  cartButtonColor: "#22c55e",
  buttonColor: "#22c55e",
  homeTitle: "Nossos Deliciosos Cupcakes",
  homeSubtitle: "Feitos com amor, entregues com carinho.",
};

export function useStoreSettings() {
  const { firestore } = useFirebase();
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (firestore) {
      loadSettings();
    }
  }, [firestore]);

  const loadSettings = async () => {
    try {
      const settingsDoc = await getDoc(doc(firestore!, "settings", "store"));
      if (settingsDoc.exists()) {
        const data = settingsDoc.data();
        setSettings({
          ...defaultSettings,
          ...data,
        });
      }
    } catch (error) {
      console.error("Error loading store settings:", error);
    } finally {
      setLoading(false);
    }
  };

  return { settings, loading };
}
