"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { useCart } from "@/hooks/use-cart";
import { ShoppingCart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuantitySelector } from "./QuantitySelector";
import { useStoreSettings } from "@/hooks/use-store-settings";

export function CartSheet() {
  const { items, totalItems, totalPrice, removeFromCart, clearCart } = useCart();
  const { settings } = useStoreSettings();
  const [open, setOpen] = useState(false);

  const cartButtonColor = settings.cartButtonColor || '#22c55e';
  const buttonColor = settings.buttonColor || '#22c55e';

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="outline" 
          size="icon" 
          className="relative border-2" 
          style={{ 
            backgroundColor: cartButtonColor,
            borderColor: cartButtonColor,
            color: 'white'
          }}
        >
          <ShoppingCart className="h-5 w-5" />
          {totalItems > 0 && (
            <Badge
              variant="default"
              className="absolute -right-2 -top-2 h-5 w-5 justify-center rounded-full p-0 bg-accent text-accent-foreground"
            >
              {totalItems}
            </Badge>
          )}
          <span className="sr-only">Abrir carrinho</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <SheetHeader className="flex-1">
            <SheetTitle style={{ color: '#000000' }}>Seu Carrinho de Compras ({totalItems})</SheetTitle>
          </SheetHeader>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setOpen(false)}
            style={{
              backgroundColor: '#dc2626',
              borderColor: '#dc2626',
              color: 'white'
            }}
          >
            Fechar
          </Button>
        </div>
        {items.length > 0 ? (
          <>
            <ScrollArea className="flex-grow my-4">
              <div className="flex flex-col gap-6 pr-6">
                {items.map((item) => (
                  <div key={item.cupcake.id} className="flex items-center gap-4">
                    <div className="relative h-20 w-20 rounded-md overflow-hidden">
                      <Image
                        src={item.cupcake.imageUrl}
                        alt={item.cupcake.name}
                        fill
                        data-ai-hint={item.cupcake.imageHint}
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold" style={{ color: '#000000' }}>{item.cupcake.name}</p>
                      <p className="text-sm" style={{ color: '#000000' }}>
                        R$ {item.cupcake.price.toFixed(2)}
                      </p>
                      <QuantitySelector
                        cupcakeId={item.cupcake.id}
                        initialQuantity={item.quantity}
                        stock={item.cupcake.stock}
                        className="mt-2"
                        darkMode={true}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => removeFromCart(item.cupcake.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <SheetFooter className="mt-auto">
              <div className="w-full space-y-4">
                <Separator />
                <div className="flex justify-between font-semibold" style={{ color: '#000000' }}>
                  <span>Subtotal</span>
                  <span>R$ {totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex flex-col gap-2">
                    <Button 
                      asChild 
                      className="w-full text-white" 
                      onClick={() => setOpen(false)}
                      style={{
                        backgroundColor: buttonColor,
                        borderColor: buttonColor,
                      }}
                    >
                        <Link href="/cart">Ver Carrinho e Finalizar</Link>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={clearCart}
                      style={{
                        backgroundColor: '#dc2626',
                        borderColor: '#dc2626',
                        color: 'white'
                      }}
                    >
                        Limpar Carrinho
                    </Button>
                </div>
              </div>
            </SheetFooter>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
            <ShoppingCart className="h-20 w-20 text-muted-foreground/50" />
            <p className="text-lg font-semibold" style={{ color: '#000000' }}>
              Seu carrinho está vazio
            </p>
            <SheetTrigger asChild>
                <Button variant="link">Comece a Comprar</Button>
            </SheetTrigger>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
