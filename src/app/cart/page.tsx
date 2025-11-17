"use client";

import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import Link from "next/link";
import { QuantitySelector } from "@/components/QuantitySelector";
import { CreditCard, ShoppingCart, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { placeOrderAction } from "../actions/order";
import { useRouter } from "next/navigation";

const checkoutSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CartPage() {
  const { items, totalPrice, totalItems, removeFromCart, clearCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: "", email: "" },
  });

  const onSubmit = async (data: CheckoutFormValues) => {
    try {
      await placeOrderAction({ customer: data, items, total: totalPrice });
      toast({
        title: "Order Placed!",
        description: "Your order has been successfully submitted.",
      });
      clearCart();
      router.push("/order/success");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Order Failed",
        description: "There was a problem placing your order. Please try again.",
      });
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
        <ShoppingCart className="h-24 w-24 text-muted-foreground/30 mb-6" />
        <h1 className="font-headline text-3xl font-bold mb-2">Your Cart is Empty</h1>
        <p className="text-lg text-muted-foreground mb-6">
          Looks like you haven't added any delicious cupcakes yet.
        </p>
        <Button asChild>
          <Link href="/">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-headline text-4xl font-bold mb-8">Your Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-0">
              <div className="flex flex-col">
                {items.map((item, index) => (
                  <div key={item.cupcake.id}>
                    <div className="flex items-center gap-4 p-6">
                      <Image
                        src={item.cupcake.imageUrl}
                        alt={item.cupcake.name}
                        width={100}
                        height={100}
                        data-ai-hint={item.cupcake.imageHint}
                        className="rounded-lg object-cover"
                      />
                      <div className="flex-1 space-y-1">
                        <h3 className="font-semibold text-lg">{item.cupcake.name}</h3>
                        <p className="text-muted-foreground">
                          ${item.cupcake.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-6">
                        <QuantitySelector
                          cupcakeId={item.cupcake.id}
                          initialQuantity={item.quantity}
                          stock={item.cupcake.stock}
                        />
                        <p className="font-semibold w-20 text-right">
                          ${(item.cupcake.price * item.quantity).toFixed(2)}
                        </p>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.cupcake.id)}
                        >
                          <Trash2 className="h-5 w-5 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    </div>
                    {index < items.length - 1 && <Separator />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <p>Subtotal ({totalItems} items)</p>
                <p className="font-semibold">${totalPrice.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p>Shipping</p>
                <p className="font-semibold">FREE</p>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <p>Total</p>
                <p>${totalPrice.toFixed(2)}</p>
              </div>
              <Separator />
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <h3 className="font-headline text-lg font-semibold pt-2">Your Details</h3>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Jane Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input placeholder="jane.doe@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" size="lg" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Placing Order...' : (
                      <>
                        <CreditCard className="mr-2 h-5 w-5" /> Place Order
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
