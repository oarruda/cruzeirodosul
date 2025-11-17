"use client";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProductDialog } from "@/components/admin/ProductDialog";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { Cupcake } from "@/types";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Save, Copy } from "lucide-react";
import { useStoreSettings } from "@/hooks/use-store-settings";

export default function AdminDashboard() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const { settings } = useStoreSettings();
  const buttonColor = settings.buttonColor || '#22c55e';
  const cupcakesCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "cupcakes") : null),
    [firestore]
  );
  const { data, isLoading } = useCollection<Cupcake>(cupcakesCollection);

  const [editingProducts, setEditingProducts] = useState<Record<string, Cupcake>>({});

  const handleFieldChange = (productId: string, field: keyof Cupcake, value: any) => {
    setEditingProducts(prev => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || data?.find(p => p.id === productId)!),
        [field]: value
      }
    }));
  };

  const handleSave = async (product: Cupcake) => {
    try {
      const editedProduct = editingProducts[product.id] || product;
      await updateDoc(doc(firestore!, "cupcakes", product.id), {
        name: editedProduct.name,
        description: editedProduct.description,
        price: Number(editedProduct.price),
        stock: Number(editedProduct.stock),
        imageUrl: editedProduct.imageUrl,
        imageHint: editedProduct.imageHint
      });
      
      // Remove from editing state
      setEditingProducts(prev => {
        const newState = { ...prev };
        delete newState[product.id];
        return newState;
      });

      toast({
        title: "Produto atualizado!",
        description: "As alterações foram salvas com sucesso.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: "Não foi possível salvar as alterações.",
      });
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;
    
    if (!firestore) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Firestore não inicializado.",
      });
      return;
    }
    
    try {
      await deleteDoc(doc(firestore, "cupcakes", productId));
      toast({
        title: "Produto excluído!",
        description: "O produto foi removido com sucesso.",
      });
    } catch (error: any) {
      console.error("Erro ao excluir produto:", error);
      toast({
        variant: "destructive",
        title: "Erro ao excluir",
        description: error?.message || "Não foi possível excluir o produto.",
      });
    }
  };

  const handleDuplicate = async (product: Cupcake) => {
    try {
      const editedProduct = editingProducts[product.id] || product;
      const { id, ...productData } = editedProduct;
      
      // Add to firestore (will auto-generate new ID)
      const newProductRef = await addDoc(collection(firestore!, "cupcakes"), {
        ...productData,
        name: `${productData.name} (Cópia)`
      });
      
      toast({
        title: "Produto duplicado!",
        description: "Uma cópia do produto foi criada com sucesso.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao duplicar",
        description: "Não foi possível duplicar o produto.",
      });
    }
  };

  const getEditedValue = (productId: string, field: keyof Cupcake, originalValue: any) => {
    return editingProducts[productId]?.[field] ?? originalValue;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline">Produtos</h1>
          <p className="text-muted-foreground">
            Gerencie seus deliciosos cupcakes aqui.
          </p>
        </div>
        <ProductDialog>
          <Button
            className="text-white"
            style={{
              backgroundColor: buttonColor,
              borderColor: buttonColor,
            }}
          >
            <PlusCircle className="mr-2 h-4 w-4" /> Adicionar produto
          </Button>
        </ProductDialog>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-24 bg-muted rounded mb-3"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {data?.map((product) => {
          const isEdited = !!editingProducts[product.id];
          return (
            <Card key={product.id} className={isEdited ? "border-primary" : ""}>
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="relative w-full aspect-square rounded-lg overflow-hidden">
                    <Image
                      src={getEditedValue(product.id, 'imageUrl', product.imageUrl)}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Input
                      value={getEditedValue(product.id, 'name', product.name)}
                      onChange={(e) => handleFieldChange(product.id, 'name', e.target.value)}
                      className="h-8 text-sm font-medium"
                      placeholder="Nome"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        step="0.01"
                        value={getEditedValue(product.id, 'price', product.price)}
                        onChange={(e) => handleFieldChange(product.id, 'price', e.target.value)}
                        className="h-7 text-xs"
                        placeholder="R$"
                      />
                      <Input
                        type="number"
                        value={getEditedValue(product.id, 'stock', product.stock)}
                        onChange={(e) => handleFieldChange(product.id, 'stock', e.target.value)}
                        className="h-7 text-xs"
                        placeholder="Est."
                      />
                    </div>

                    <Textarea
                      value={getEditedValue(product.id, 'description', product.description)}
                      onChange={(e) => handleFieldChange(product.id, 'description', e.target.value)}
                      className="h-16 resize-none text-xs"
                      placeholder="Descrição"
                    />

                    <Input
                      value={getEditedValue(product.id, 'imageUrl', product.imageUrl)}
                      onChange={(e) => handleFieldChange(product.id, 'imageUrl', e.target.value)}
                      className="h-7 text-xs"
                      placeholder="URL da imagem"
                    />

                    <Input
                      value={getEditedValue(product.id, 'imageHint', product.imageHint)}
                      onChange={(e) => handleFieldChange(product.id, 'imageHint', e.target.value)}
                      className="h-7 text-xs"
                      placeholder="Dica IA"
                      maxLength={30}
                    />

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleSave(product)}
                        size="sm"
                        className="flex-1 h-8 text-white"
                        disabled={!isEdited}
                        style={{
                          backgroundColor: buttonColor,
                          borderColor: buttonColor,
                        }}
                      >
                        <Save className="h-3 w-3" />
                      </Button>
                      <Button
                        onClick={() => handleDuplicate(product)}
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0"
                        title="Duplicar produto"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(product.id)}
                        size="sm"
                        variant="destructive"
                        className="h-8 w-8 p-0"
                        title="Excluir produto"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
