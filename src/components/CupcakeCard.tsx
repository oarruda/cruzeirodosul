"use client";

import { useState } from "react";
import Image from "next/image";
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
import type { Cupcake } from "@/types";
import { ShoppingCart } from "lucide-react";
import { QuantitySelector } from "./QuantitySelector";

type CupcakeCardProps = {
  cupcake: Cupcake;
};

export function CupcakeCard({ cupcake }: CupcakeCardProps) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addToCart(cupcake, quantity);
    toast({
      title: "Added to cart!",
      description: `${quantity} x ${cupcake.name} added to your cart.`,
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
          <p className="font-bold text-primary mt-1">${cupcake.price.toFixed(2)}</p>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-6 pt-0">
        <CardDescription>{cupcake.description}</CardDescription>
      </CardContent>
      <CardFooter className="p-6 pt-0 mt-auto">
        <div className="w-full flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Quantity</span>
                <QuantitySelector
                    cupcakeId={cupcake.id}
                    initialQuantity={quantity}
                    onQuantityChange={handleQuantityChange}
                    stock={cupcake.stock}
                />
            </div>
            <Button className="w-full" onClick={handleAddToCart} variant="default">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
