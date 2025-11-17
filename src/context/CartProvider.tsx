"use client";

import type { CartItem, Cupcake } from "@/types";
import { createContext, useState, useEffect, useMemo } from "react";
import type { ReactNode } from "react";

interface CartContextType {
  items: CartItem[];
  addToCart: (cupcake: Cupcake, quantity: number) => void;
  updateQuantity: (cupcakeId: string, quantity: number) => void;
  removeFromCart: (cupcakeId: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage after hydration
  useEffect(() => {
    const savedCart = localStorage.getItem("rainbow_cart");
    if (savedCart) {
      setItems(JSON.parse(savedCart));
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage whenever items change (but only after hydration)
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem("rainbow_cart", JSON.stringify(items));
    }
  }, [items, isHydrated]);

  const addToCart = (cupcake: Cupcake, quantity: number) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find(
        (item) => item.cupcake.id === cupcake.id
      );
      if (existingItem) {
        return prevItems.map((item) =>
          item.cupcake.id === cupcake.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevItems, { cupcake, quantity }];
    });
  };

  const updateQuantity = (cupcakeId: string, quantity: number) => {
    setItems((prevItems) =>
      prevItems
        .map((item) =>
          item.cupcake.id === cupcakeId ? { ...item, quantity } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cupcakeId: string) => {
    setItems((prevItems) =>
      prevItems.filter((item) => item.cupcake.id !== cupcakeId)
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const totalPrice = useMemo(() => {
    return items.reduce(
      (sum, item) => sum + item.cupcake.price * item.quantity,
      0
    );
  }, [items]);

  const value = {
    items,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
