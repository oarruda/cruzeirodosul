import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function OrderSuccessPage() {
  return (
    <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
      <CheckCircle2 className="h-24 w-24 text-green-500 mb-6" />
      <h1 className="font-headline text-4xl font-bold mb-2">
        Thank You For Your Order!
      </h1>
      <p className="text-lg text-muted-foreground max-w-md mb-8">
        Your order has been placed successfully. A confirmation email with the
        details of your order will be sent to you shortly.
      </p>
      <Button asChild>
        <Link href="/">Continue Shopping</Link>
      </Button>
    </div>
  );
}
