"use client";

import { ReactNode, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Cupcake } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "../ui/textarea";
import { useFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { useStoreSettings } from "@/hooks/use-store-settings";

  const productSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
  description: z.string().min(10, "A descrição deve ter pelo menos 10 caracteres"),
  price: z.coerce.number().min(0, "O preço não pode ser negativo"),
  stock: z.coerce.number().int().min(0, "O estoque não pode ser negativo"),
  imageUrl: z.string().url("Deve ser uma URL válida"),
  imageHint: z.string().max(30, "Sugestão muito longa"),
});

type ProductFormValues = z.infer<typeof productSchema>;

type ProductDialogProps = {
  children: ReactNode;
  cupcakeToEdit?: Cupcake;
};

export function ProductDialog({ children, cupcakeToEdit }: ProductDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { firestore } = useFirebase();
  const { settings } = useStoreSettings();
  const buttonColor = settings.buttonColor || '#22c55e';
  const isEditMode = !!cupcakeToEdit;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: isEditMode
      ? {
          name: cupcakeToEdit.name,
          description: cupcakeToEdit.description,
          price: cupcakeToEdit.price,
          stock: cupcakeToEdit.stock,
          imageUrl: cupcakeToEdit.imageUrl,
          imageHint: cupcakeToEdit.imageHint,
        }
      : {
          name: "",
          description: "",
          price: 0,
          stock: 0,
          imageUrl: "https://picsum.photos/seed/new/400/400",
          imageHint: "",
        },
  });

  const onSubmit = async (data: ProductFormValues) => {
    if (!firestore) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Firestore não está disponível.",
      });
      return;
    }
    
    if (isEditMode && cupcakeToEdit) {
      const cupcakeRef = doc(firestore, "cupcakes", cupcakeToEdit.id);
      setDocumentNonBlocking(cupcakeRef, data, { merge: true });
      toast({ title: "Sucesso", description: "Cupcake atualizado." });
    } else {
      const cupcakesCollection = collection(firestore, "cupcakes");
      addDocumentNonBlocking(cupcakesCollection, data);
      toast({ title: "Sucesso", description: "Novo cupcake adicionado." });
    }
    setOpen(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">
            {isEditMode ? "Editar cupcake" : "Adicionar novo cupcake"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Atualize os detalhes deste cupcake."
              : "Preencha os detalhes do novo cupcake."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl><Textarea {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Preço (R$)</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="stock" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Estoque</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>
            <FormField control={form.control} name="imageUrl" render={({ field }) => (
                <FormItem>
                    <FormLabel>URL da imagem</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="imageHint" render={({ field }) => (
                <FormItem>
                    <FormLabel>Sugestão de imagem</FormLabel>
                    <FormControl><Input placeholder="ex.: cupcake de chocolate" {...field} /></FormControl>
                    <FormDescription>Uma ou duas palavras-chave para busca de imagem por IA.</FormDescription>
                    <FormMessage />
                </FormItem>
            )} />

            <Button 
              type="submit" 
              disabled={form.formState.isSubmitting}
              className="text-white"
              style={{
                backgroundColor: buttonColor,
                borderColor: buttonColor,
              }}
            >
              {form.formState.isSubmitting ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
