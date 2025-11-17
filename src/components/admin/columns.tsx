"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Cupcake } from "@/types"
import { ProductDialog } from "./ProductDialog"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"
import { Badge } from "../ui/badge"
import { useFirebase, deleteDocumentNonBlocking } from "@/firebase"
import { doc, deleteDoc } from "firebase/firestore"

const DeleteMenuItem = ({ cupcakeId }: { cupcakeId: string }) => {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const { firestore } = useFirebase();

  const onDelete = () => {
    if (!firestore) {
        toast({ variant: "destructive", title: "Erro", description: "Firestore não disponível." });
        return;
    }
    setIsDeleting(true);
    const docRef = doc(firestore, "cupcakes", cupcakeId);
    deleteDocumentNonBlocking(docRef);
    toast({ title: "Sucesso", description: "Cupcake excluído." });
    // Note: No finally block needed as we are not awaiting
    setIsDeleting(false); 
  };

  return (
    <DropdownMenuItem onClick={onDelete} disabled={isDeleting} className="text-destructive">
      {isDeleting ? 'Excluindo...' : 'Excluir'}
    </DropdownMenuItem>
  );
};


export const columns: ColumnDef<Cupcake>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "price",
    header: () => <div className="text-right">Preço</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("price"))
      const formatted = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(amount)

      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: "stock",
    header: ({ column }) => {
        return (
          <div className="text-center">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Estoque
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )
      },
    cell: ({ row }) => {
        const stock = row.getValue("stock") as number;
        return (
            <div className="text-center">
                <Badge variant={stock < 10 ? 'destructive' : 'secondary'}>{stock}</Badge>
            </div>
        )
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const cupcake = row.original

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ações</DropdownMenuLabel>
              <ProductDialog cupcakeToEdit={cupcake}>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Editar</DropdownMenuItem>
              </ProductDialog>
              <DeleteMenuItem cupcakeId={cupcake.id} />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
