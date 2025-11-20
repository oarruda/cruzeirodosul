"use client";

import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { placeOrderAction } from "../actions/order";
import { useRouter } from "next/navigation";
import { useStoreSettings } from "@/hooks/use-store-settings";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const checkoutSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  whatsapp: z.string()
    .regex(/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/, "Digite no formato (XX) XXXXX-XXXX")
    .min(14, "Digite DDD + número completo"),
  cep: z.string()
    .regex(/^\d{5}-?\d{3}$/, "Digite um CEP válido (XXXXX-XXX)")
    .min(8, "CEP deve ter 8 dígitos"),
  street: z.string().min(3, "Digite o nome da rua"),
  number: z.string().min(1, "Digite o número"),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, "Digite o bairro"),
  city: z.string().min(2, "Digite a cidade"),
  state: z.string().length(2, "Digite a UF (ex: SP)"),
  deliveryMethod: z.enum(["motoboy"], { 
    errorMap: () => ({ message: "Selecione a forma de envio" }) 
  }),
  paymentMethod: z.enum(["pix", "dinheiro"], { 
    errorMap: () => ({ message: "Selecione a forma de pagamento" }) 
  }),
  cashAmount: z.string().optional(),
}).refine((data) => {
  if (data.paymentMethod === 'dinheiro') {
    const amount = parseFloat(data.cashAmount || '0');
    return data.cashAmount && amount > 0;
  }
  return true;
}, {
  message: "Informe o valor em dinheiro",
  path: ["cashAmount"],
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CartPage() {
  const { items, totalPrice, totalItems, removeFromCart, clearCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [showPixDialog, setShowPixDialog] = useState(false);
  const [orderDetails, setOrderDetails] = useState<CheckoutFormValues | null>(null);
  const { settings } = useStoreSettings();
  const buttonColor = settings.buttonColor || '#22c55e';

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { 
      name: "", 
      whatsapp: "",
      cep: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      cashAmount: "",
      deliveryMethod: "motoboy",
      paymentMethod: "pix"
    },
  });

  const fetchAddressByCep = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '');
    
    if (cleanCep.length !== 8) return;
    
    setIsLoadingCep(true);
    
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();
      
      if (data.erro) {
        toast({
          variant: "destructive",
          title: "CEP não encontrado",
          description: "Por favor, verifique o CEP digitado.",
        });
        return;
      }
      
      // Auto-fill address fields
      form.setValue('street', data.logradouro || '');
      form.setValue('neighborhood', data.bairro || '');
      form.setValue('city', data.localidade || '');
      form.setValue('state', data.uf || '');
      
      // Validate if it's São Paulo
      if (data.localidade !== 'São Paulo') {
        toast({
          variant: "destructive",
          title: "Área de entrega indisponível",
          description: "No momento, entregamos apenas em São Paulo/SP.",
        });
      } else {
        toast({
          title: "Endereço encontrado!",
          description: "Verifique os dados e complete o número.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao buscar CEP",
        description: "Não foi possível consultar o CEP. Tente novamente.",
      });
    } finally {
      setIsLoadingCep(false);
    }
  };

  const onSubmit = async (data: CheckoutFormValues) => {
    // If PIX payment, show dialog first
    if (data.paymentMethod === 'pix') {
      setOrderDetails(data);
      setShowPixDialog(true);
      return;
    }
    
    // For cash payment, process immediately
    await processOrder(data);
  };

  const processOrder = async (data: CheckoutFormValues) => {
    try {
      // Extract only digits from formatted phone and CEP
      const cleanWhatsapp = data.whatsapp.replace(/\D/g, '');
      const cleanCep = data.cep.replace(/\D/g, '');
      
      // Save order to Firestore first
      await placeOrderAction({ 
        customer: { 
          name: data.name, 
          whatsapp: cleanWhatsapp,
          address: {
            cep: cleanCep,
            street: data.street,
            number: data.number,
            complement: data.complement || "",
            neighborhood: data.neighborhood,
            city: data.city,
            state: data.state
          },
          deliveryMethod: data.deliveryMethod,
          paymentMethod: data.paymentMethod
        }, 
        items, 
        total: totalPrice 
      });
      
      // Create order message for WhatsApp
      const itemsList = items.map((item, idx) => 
        `${idx + 1}. ${item.cupcake.name} - ${item.quantity}x R$ ${item.cupcake.price.toFixed(2)}`
      ).join('\n');
      
      const address = `${data.street}, ${data.number}${data.complement ? ' - ' + data.complement : ''}\n${data.neighborhood} - ${data.city}/${data.state}\nCEP: ${data.cep}`;
      
      const paymentLabel = data.paymentMethod === 'pix' ? 'PIX' : 'Dinheiro na entrega';
      
      let paymentInfo = `*Forma de Pagamento:* ${paymentLabel}`;
      if (data.paymentMethod === 'dinheiro' && data.cashAmount) {
        const cashAmount = parseFloat(data.cashAmount);
        const change = cashAmount - totalPrice;
        paymentInfo += `\n*Valor em dinheiro:* R$ ${cashAmount.toFixed(2)}`;
        paymentInfo += `\n*Troco para:* R$ ${change.toFixed(2)}`;
      }
      
      const message = `*Novo Pedido - ${settings.storeName}* 🧁\n\n` +
        `*Cliente:* ${data.name}\n` +
        `*WhatsApp:* ${data.whatsapp}\n\n` +
        `*Endereço de Entrega:*\n${address}\n\n` +
        `*Forma de Envio:* Motoboy (São Paulo)\n` +
        `${paymentInfo}\n\n` +
        `*Itens do pedido:*\n${itemsList}\n\n` +
        `*Total:* R$ ${totalPrice.toFixed(2)}`;
      
      // Clear cart
      clearCart();
      
      // Send order to store's WhatsApp (from settings)
      const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
      
      // Show success message
      toast({
        title: "Pedido realizado!",
        description: "Abrindo WhatsApp para confirmar seu pedido...",
      });
      
      // Reset form
      form.reset();
    } catch (error) {
      console.error('Order error:', error);
      toast({
        variant: "destructive",
        title: "Falha no pedido",
        description: error instanceof Error ? error.message : "Houve um problema ao processar seu pedido. Por favor, tente novamente.",
      });
    }
  };

  const handlePixDialogClose = () => {
    setShowPixDialog(false);
    setOrderDetails(null);
    // Don't redirect, stay on cart page
  };

  const handleConfirmPixPayment = async () => {
    if (orderDetails) {
      await processOrder(orderDetails);
      setShowPixDialog(false);
      setOrderDetails(null);
      // Redirect to home after successful payment confirmation
      router.push('/');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
        <ShoppingCart className="h-24 w-24 text-muted-foreground/30 mb-6" />
        <h1 className="font-headline text-3xl font-bold mb-2">Seu carrinho está vazio</h1>
        <p className="text-lg text-muted-foreground mb-6">
          Parece que você ainda não adicionou nenhum cupcake delicioso.
        </p>
        <Button 
          asChild
          className="text-white"
          style={{
            backgroundColor: buttonColor,
            borderColor: buttonColor,
          }}
        >
          <Link href="/">Começar a comprar</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-headline text-4xl font-bold mb-8">Seu carrinho</h1>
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
                          R$ {item.cupcake.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-6">
                        <QuantitySelector
                          cupcakeId={item.cupcake.id}
                          initialQuantity={item.quantity}
                          stock={item.cupcake.stock}
                        />
                        <p className="font-semibold w-20 text-right">
                          R$ {(item.cupcake.price * item.quantity).toFixed(2)}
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
              <CardTitle className="font-headline">Resumo do pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <p>Subtotal ({totalItems} itens)</p>
                <p className="font-semibold">R$ {totalPrice.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p>Frete</p>
                <p className="font-semibold">GRÁTIS</p>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <p>Total</p>
                <p>R$ {totalPrice.toFixed(2)}</p>
              </div>
              <Separator />
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <h3 className="font-headline text-lg font-semibold pt-2">Seus dados</h3>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome completo</FormLabel>
                        <FormControl>
                          <Input placeholder="Maria Silva" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="whatsapp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>WhatsApp</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="(11) 99477-8554" 
                            {...field} 
                            maxLength={15}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              let formatted = value;
                              
                              if (value.length > 0) {
                                formatted = `(${value.substring(0, 2)}`;
                                if (value.length > 2) {
                                  formatted += `) ${value.substring(2, 7)}`;
                                }
                                if (value.length > 7) {
                                  formatted += `-${value.substring(7, 11)}`;
                                }
                              }
                              
                              field.onChange(formatted);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <h3 className="font-headline text-lg font-semibold pt-4">Endereço de entrega</h3>
                  
                  <FormField
                    control={form.control}
                    name="cep"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CEP</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="12345-678" 
                            {...field}
                            maxLength={9}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              let formatted = value;
                              if (value.length > 5) {
                                formatted = `${value.substring(0, 5)}-${value.substring(5, 8)}`;
                              }
                              field.onChange(formatted);
                              
                              // Auto-fetch address when CEP is complete
                              if (value.length === 8) {
                                fetchAddressByCep(formatted);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="street"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Rua</FormLabel>
                          <FormControl>
                            <Input placeholder="Av. Paulista" {...field} disabled={isLoadingCep} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="number"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Número</FormLabel>
                          <FormControl>
                            <Input placeholder="123" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="complement"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Complemento</FormLabel>
                          <FormControl>
                            <Input placeholder="Apto 45" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="neighborhood"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bairro</FormLabel>
                        <FormControl>
                          <Input placeholder="Bela Vista" {...field} disabled={isLoadingCep} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Cidade</FormLabel>
                          <FormControl>
                            <Input placeholder="São Paulo" {...field} disabled={isLoadingCep} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>UF</FormLabel>
                          <FormControl>
                            <Input placeholder="SP" {...field} maxLength={2} style={{ textTransform: 'uppercase' }} disabled={isLoadingCep} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <h3 className="font-headline text-lg font-semibold pt-4">Dados da entrega</h3>
                  
                  <FormField
                    control={form.control}
                    name="deliveryMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Forma de envio</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a forma de envio" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="motoboy">Motoboy - São Paulo (GRÁTIS)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Forma de pagamento</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col space-y-1"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="pix" />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer">
                                PIX
                              </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="dinheiro" />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer">
                                Dinheiro na entrega
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {form.watch("paymentMethod") === "dinheiro" && (
                    <FormField
                      control={form.control}
                      name="cashAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Valor em dinheiro</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              step="0.01"
                              min={totalPrice}
                              placeholder={`Mínimo: R$ ${totalPrice.toFixed(2)}`}
                            />
                          </FormControl>
                          <p className="text-sm text-muted-foreground">
                            Total do pedido: R$ {totalPrice.toFixed(2)}
                            {field.value && parseFloat(field.value) > totalPrice && (
                              <span className="block text-primary font-medium mt-1">
                                Troco: R$ {(parseFloat(field.value) - totalPrice).toFixed(2)}
                              </span>
                            )}
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  
                  <Button 
                    type="submit" 
                    className="w-full text-white" 
                    size="lg" 
                    disabled={form.formState.isSubmitting}
                    style={{
                      backgroundColor: buttonColor,
                      borderColor: buttonColor,
                    }}
                  >
                    {form.formState.isSubmitting ? 'Processando pedido...' : (
                      <>
                        <CreditCard className="mr-2 h-5 w-5" /> Finalizar pedido
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showPixDialog} onOpenChange={setShowPixDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl" style={{ color: '#000000' }}>Pagamento via PIX</DialogTitle>
            <DialogDescription className="text-base pt-4" style={{ color: '#000000' }}>
              Seu pedido foi confirmado! Para concluir, realize o pagamento via PIX em até <strong className="text-primary">5 minutos</strong>.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <p className="text-sm font-medium" style={{ color: '#000000' }}>Chave PIX (Telefone):</p>
              <p className="text-2xl font-bold text-primary">(11) 98537-4112</p>
            </div>
            
            <div className="bg-primary/10 p-4 rounded-lg">
              <p className="text-sm font-medium mb-2" style={{ color: '#000000' }}>Valor total do pedido:</p>
              <p className="text-3xl font-bold text-primary">R$ {totalPrice.toFixed(2)}</p>
            </div>

            <div className="text-sm space-y-1" style={{ color: '#000000' }}>
              <p>• Abra o aplicativo do seu banco</p>
              <p>• Escolha a opção PIX</p>
              <p>• Cole ou digite a chave acima</p>
              <p>• Confirme o valor e realize o pagamento</p>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={handlePixDialogClose}
              className="w-full sm:w-auto"
              style={{
                backgroundColor: '#dc2626',
                borderColor: '#dc2626',
                color: 'white'
              }}
            >
              Fechar
            </Button>
            <Button 
              onClick={handleConfirmPixPayment}
              className="w-full sm:w-auto text-white"
              style={{
                backgroundColor: buttonColor,
                borderColor: buttonColor,
              }}
            >
              Confirmar e Enviar Pedido
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
