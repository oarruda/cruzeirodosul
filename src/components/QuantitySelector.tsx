"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

type QuantitySelectorProps = {
  cupcakeId: string;
  initialQuantity: number;
  stock: number;
  onQuantityChange?: (quantity: number) => void;
  className?: string;
};

export function QuantitySelector({
  cupcakeId,
  initialQuantity,
  stock,
  onQuantityChange,
  className
}: QuantitySelectorProps) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const { updateQuantity } = useCart();

  useEffect(() => {
    setQuantity(initialQuantity);
  }, [initialQuantity]);

  const handleUpdate = (newQuantity: number) => {
    const validQuantity = Math.max(1, Math.min(newQuantity, stock));
    setQuantity(validQuantity);
    if (onQuantityChange) {
      onQuantityChange(validQuantity);
    } else {
      updateQuantity(cupcakeId, validQuantity);
    }
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => handleUpdate(quantity - 1)}
        disabled={quantity <= 1}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Input
        type="number"
        className="h-8 w-14 text-center"
        value={quantity}
        onChange={(e) => handleUpdate(parseInt(e.target.value, 10) || 1)}
        min="1"
        max={stock}
      />
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => handleUpdate(quantity + 1)}
        disabled={quantity >= stock}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
