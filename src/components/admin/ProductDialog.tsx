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
import { useFirebase } from "@/firebase";
import { addDoc, collection, doc, setDoc } from "firebase/firestore";

const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  imageUrl: z.string().url("Must be a valid URL"),
  imageHint: z.string().max(30, "Hint too long"),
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
            title: "Error",
            description: "Firestore is not available.",
        });
        return;
    }
    try {
      if (isEditMode) {
        const cupcakeRef = doc(firestore, "cupcakes", cupcakeToEdit.id);
        await setDoc(cupcakeRef, data, { merge: true });
        toast({ title: "Success", description: "Cupcake updated." });
      } else {
        await addDoc(collection(firestore, "cupcakes"), data);
        toast({ title: "Success", description: "New cupcake added." });
      }
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An error occurred. Please try again.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">
            {isEditMode ? "Edit Cupcake" : "Add New Cupcake"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the details of this cupcake."
              : "Fill in the details for the new cupcake."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Textarea {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Price ($)</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="stock" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Stock</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>
            <FormField control={form.control} name="imageUrl" render={({ field }) => (
                <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="imageHint" render={({ field }) => (
                <FormItem>
                    <FormLabel>Image Hint</FormLabel>
                    <FormControl><Input placeholder="e.g. chocolate cupcake" {...field} /></FormControl>
                    <FormDescription>One or two keywords for AI image search.</FormDescription>
                    <FormMessage />
                </Item>
            )} />

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
