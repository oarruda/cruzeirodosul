"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useFirebase } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

type StoreSettings = {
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

export default function SettingsPage() {
  const { user, isUserLoading } = useUser();
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>({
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
  });

  useEffect(() => {
    if (firestore && user) {
      loadSettings();
    }
  }, [firestore, user]);

  const loadSettings = async () => {
    try {
      const settingsDoc = await getDoc(doc(firestore!, "settings", "store"));
      if (settingsDoc.exists()) {
        const data = settingsDoc.data();
        setSettings({
          storeName: data.storeName || "",
          logoUrl: data.logoUrl || "",
          whatsappNumber: data.whatsappNumber || "5511994778554",
          cnpj: data.cnpj || "",
          footerText: data.footerText || "",
          displayMode: data.displayMode || "name",
          headerColor: data.headerColor || "#ffffff",
          bodyColor: data.bodyColor || "#f8f9fa",
          footerColor: data.footerColor || "#1a1a1a",
          headerTextColor: data.headerTextColor || "#ffffff",
          bodyTextColor: data.bodyTextColor || "#000000",
          footerTextColor: data.footerTextColor || "#000000",
          bodyGradient: data.bodyGradient || "",
          gradientColor1: data.gradientColor1 || "#667eea",
          gradientColor2: data.gradientColor2 || "#764ba2",
          cartButtonColor: data.cartButtonColor || "#22c55e",
          buttonColor: data.buttonColor || "#22c55e",
          homeTitle: data.homeTitle || "Nossos Deliciosos Cupcakes",
          homeSubtitle: data.homeSubtitle || "Feitos com amor, entregues com carinho.",
        });
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar configurações",
        description: "Não foi possível carregar as configurações da loja.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(firestore!, "settings", "store"), settings);
      toast({
        title: "Configurações salvas!",
        description: "As configurações da loja foram atualizadas com sucesso.",
      });
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (isUserLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Configurações da Loja</h1>
      
      <div className="grid gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
            <CardDescription>
              Configure o nome e logotipo da sua loja
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="storeName">Nome da Loja</Label>
              <Input
                id="storeName"
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                placeholder="Nome da sua loja"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="homeTitle">Título da Página Inicial</Label>
              <Input
                id="homeTitle"
                value={settings.homeTitle}
                onChange={(e) => setSettings({ ...settings, homeTitle: e.target.value })}
                placeholder="Nossos Deliciosos Cupcakes"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="homeSubtitle">Subtítulo da Página Inicial</Label>
              <Input
                id="homeSubtitle"
                value={settings.homeSubtitle}
                onChange={(e) => setSettings({ ...settings, homeSubtitle: e.target.value })}
                placeholder="Feitos com amor, entregues com carinho."
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="logoUrl">URL do Logotipo</Label>
              <Input
                id="logoUrl"
                value={settings.logoUrl}
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                placeholder="https://exemplo.com/logo.png"
              />
              <p className="text-xs text-muted-foreground">
                Cole a URL da imagem do logotipo (recomendado: 500x500px ou menor)
              </p>
              {settings.logoUrl && (
                <div className="mt-2 p-4 border rounded-lg bg-muted/50">
                  <img 
                    src={settings.logoUrl} 
                    alt="Logo preview" 
                    className="h-24 object-contain mx-auto"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="displayMode">Exibir Logotipo no Cabeçalho</Label>
              <Button
                type="button"
                variant={settings.displayMode === 'logo' ? 'default' : 'outline'}
                className="w-full"
                onClick={() => setSettings({ 
                  ...settings, 
                  displayMode: settings.displayMode === 'logo' ? 'name' : 'logo' 
                })}
              >
                {settings.displayMode === 'logo' ? 'Desativar Logotipo' : 'Ativar Logotipo'}
              </Button>
              <p className="text-xs text-muted-foreground">
                {settings.displayMode === 'logo' 
                  ? (settings.logoUrl ? 'Logotipo ativo. Clique para mostrar o nome da loja.' : 'Atenção: Configure a URL do logotipo acima.') 
                  : 'Nome da loja ativo. Clique para mostrar o logotipo.'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>WhatsApp para Pedidos</CardTitle>
            <CardDescription>
              Número que receberá os pedidos da loja
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="whatsappNumber">Número do WhatsApp</Label>
              <Input
                id="whatsappNumber"
                value={settings.whatsappNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setSettings({ ...settings, whatsappNumber: value });
                }}
                placeholder="5511999998888"
                maxLength={13}
              />
              <p className="text-sm text-muted-foreground">
                Formato: 55 + DDD + Número (ex: 5511999998888)
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informações Legais</CardTitle>
            <CardDescription>
              Dados que aparecerão no rodapé do site
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cnpj">CNPJ</Label>
              <Input
                id="cnpj"
                value={settings.cnpj}
                onChange={(e) => {
                  let value = e.target.value.replace(/\D/g, '');
                  if (value.length > 14) value = value.slice(0, 14);
                  
                  // Format CNPJ: XX.XXX.XXX/XXXX-XX
                  if (value.length > 12) {
                    value = value.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
                  } else if (value.length > 8) {
                    value = value.replace(/^(\d{2})(\d{3})(\d{3})(\d+)$/, '$1.$2.$3/$4');
                  } else if (value.length > 5) {
                    value = value.replace(/^(\d{2})(\d{3})(\d+)$/, '$1.$2.$3');
                  } else if (value.length > 2) {
                    value = value.replace(/^(\d{2})(\d+)$/, '$1.$2');
                  }
                  
                  setSettings({ ...settings, cnpj: value });
                }}
                placeholder="00.000.000/0000-00"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="footerText">Texto do Rodapé</Label>
              <Textarea
                id="footerText"
                value={settings.footerText}
                onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
                placeholder="Informações adicionais para o rodapé (endereço, horário de funcionamento, etc.)"
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cores do Site</CardTitle>
            <CardDescription>
              Personalize as cores do cabeçalho, corpo e rodapé
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="headerColor">Cor do Cabeçalho</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="headerColor"
                  type="color"
                  value={settings.headerColor}
                  onChange={(e) => setSettings({ ...settings, headerColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.headerColor}
                  onChange={(e) => setSettings({ ...settings, headerColor: e.target.value })}
                  placeholder="#ffffff"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bodyColor">Cor do Corpo da Página</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="bodyColor"
                  type="color"
                  value={settings.bodyColor}
                  onChange={(e) => setSettings({ ...settings, bodyColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.bodyColor}
                  onChange={(e) => setSettings({ ...settings, bodyColor: e.target.value })}
                  placeholder="#f8f9fa"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Gradiente do Corpo (opcional)</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="gradientColor1" className="text-xs">Cor Inicial</Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="gradientColor1"
                      type="color"
                      value={settings.gradientColor1}
                      onChange={(e) => {
                        const color1 = e.target.value;
                        setSettings({ 
                          ...settings, 
                          gradientColor1: color1,
                          bodyGradient: `linear-gradient(135deg, ${color1} 0%, ${settings.gradientColor2} 100%)`
                        });
                      }}
                      className="w-16 h-10 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={settings.gradientColor1}
                      onChange={(e) => {
                        const color1 = e.target.value;
                        setSettings({ 
                          ...settings, 
                          gradientColor1: color1,
                          bodyGradient: `linear-gradient(135deg, ${color1} 0%, ${settings.gradientColor2} 100%)`
                        });
                      }}
                      placeholder="#667eea"
                      className="flex-1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="gradientColor2" className="text-xs">Cor Final</Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="gradientColor2"
                      type="color"
                      value={settings.gradientColor2}
                      onChange={(e) => {
                        const color2 = e.target.value;
                        setSettings({ 
                          ...settings, 
                          gradientColor2: color2,
                          bodyGradient: `linear-gradient(135deg, ${settings.gradientColor1} 0%, ${color2} 100%)`
                        });
                      }}
                      className="w-16 h-10 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={settings.gradientColor2}
                      onChange={(e) => {
                        const color2 = e.target.value;
                        setSettings({ 
                          ...settings, 
                          gradientColor2: color2,
                          bodyGradient: `linear-gradient(135deg, ${settings.gradientColor1} 0%, ${color2} 100%)`
                        });
                      }}
                      placeholder="#764ba2"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
              <div className="p-3 rounded border" style={{ background: settings.bodyGradient || settings.bodyColor }}>
                <p className="text-xs text-center">Pré-visualização do fundo</p>
              </div>
              <p className="text-xs text-muted-foreground">
                O gradiente sobrescreve a cor sólida. Deixe as cores vazias para usar apenas cor sólida.
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cartButtonColor">Cor do Botão do Carrinho</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="cartButtonColor"
                  type="color"
                  value={settings.cartButtonColor}
                  onChange={(e) => setSettings({ ...settings, cartButtonColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.cartButtonColor}
                  onChange={(e) => setSettings({ ...settings, cartButtonColor: e.target.value })}
                  placeholder="#22c55e"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="buttonColor">Cor de Todos os Botões</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="buttonColor"
                  type="color"
                  value={settings.buttonColor}
                  onChange={(e) => setSettings({ ...settings, buttonColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.buttonColor}
                  onChange={(e) => setSettings({ ...settings, buttonColor: e.target.value })}
                  placeholder="#22c55e"
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Esta cor será aplicada a todos os botões do site (adicionar ao carrinho, finalizar pedido, etc)
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="footerColor">Cor do Rodapé</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="footerColor"
                  type="color"
                  value={settings.footerColor}
                  onChange={(e) => setSettings({ ...settings, footerColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.footerColor}
                  onChange={(e) => setSettings({ ...settings, footerColor: e.target.value })}
                  placeholder="#1a1a1a"
                  className="flex-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cores das Fontes</CardTitle>
            <CardDescription>
              Personalize as cores do texto do cabeçalho, corpo e rodapé
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="headerTextColor">Cor da Fonte do Cabeçalho</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="headerTextColor"
                  type="color"
                  value={settings.headerTextColor}
                  onChange={(e) => setSettings({ ...settings, headerTextColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.headerTextColor}
                  onChange={(e) => setSettings({ ...settings, headerTextColor: e.target.value })}
                  placeholder="#ffffff"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bodyTextColor">Cor da Fonte do Corpo</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="bodyTextColor"
                  type="color"
                  value={settings.bodyTextColor}
                  onChange={(e) => setSettings({ ...settings, bodyTextColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.bodyTextColor}
                  onChange={(e) => setSettings({ ...settings, bodyTextColor: e.target.value })}
                  placeholder="#000000"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="footerTextColor">Cor da Fonte do Rodapé</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="footerTextColor"
                  type="color"
                  value={settings.footerTextColor}
                  onChange={(e) => setSettings({ ...settings, footerTextColor: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={settings.footerTextColor}
                  onChange={(e) => setSettings({ ...settings, footerTextColor: e.target.value })}
                  placeholder="#000000"
                  className="flex-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Button 
          onClick={handleSave} 
          disabled={saving} 
          size="lg"
          className="text-white"
          style={{
            backgroundColor: settings.buttonColor || '#22c55e',
            borderColor: settings.buttonColor || '#22c55e',
          }}
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            "Salvar Configurações"
          )}
        </Button>
      </div>
    </div>
  );
}
