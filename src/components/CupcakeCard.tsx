"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { useStoreSettings } from "@/hooks/use-store-settings";
import type { Cupcake } from "@/types";
import { ShoppingCart } from "lucide-react";
import { QuantitySelector } from "./QuantitySelector";

type CupcakeCardProps = {
  cupcake: Cupcake;
};

export function CupcakeCard({ cupcake }: CupcakeCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [showViewCart, setShowViewCart] = useState(false);
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { settings } = useStoreSettings();

  const handleAddToCart = () => {
    addToCart(cupcake, quantity);
    setShowViewCart(true);
    toast({
      title: "Adicionado ao carrinho!",
      description: `${quantity} x ${cupcake.name} adicionado ao seu carrinho.`,
    });
  };

  const handleQuantityChange = (newQuantity: number) => {
    setQuantity(newQuantity);
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="relative aspect-square w-full">
          <Image
            src={cupcake.imageUrl}
            alt={cupcake.name}
            fill
            data-ai-hint={cupcake.imageHint}
            className="object-cover"
          />
        </div>
        <div className="p-6 pb-2">
          <CardTitle className="font-headline text-xl">
            {cupcake.name}
          </CardTitle>
          <p className="font-bold text-primary mt-1">R$ {cupcake.price.toFixed(2)}</p>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-6 pt-0">
        <CardDescription>{cupcake.description}</CardDescription>
      </CardContent>
      <CardFooter className="p-6 pt-0 mt-auto">
        <div className="w-full flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Quantidade</span>
                <QuantitySelector
                    cupcakeId={cupcake.id}
                    initialQuantity={quantity}
                    onQuantityChange={handleQuantityChange}
                    stock={cupcake.stock}
                />
            </div>
            {showViewCart ? (
              <Link href="/cart" className="w-full">
                <Button 
                  className="w-full text-white" 
                  variant="outline"
                  style={{
                    backgroundColor: settings.buttonColor || '#22c55e',
                    borderColor: settings.buttonColor || '#22c55e',
                  }}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Ver Carrinho
                </Button>
              </Link>
            ) : (
              <Button 
                className="w-full text-white" 
                onClick={handleAddToCart} 
                variant="default"
                style={{
                  backgroundColor: settings.buttonColor || '#22c55e',
                  borderColor: settings.buttonColor || '#22c55e',
                }}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Adicionar ao Carrinho
              </Button>
            )}
        </div>
      </CardFooter>
    </Card>
  );
}
