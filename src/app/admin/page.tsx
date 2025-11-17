"use client";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProductDataTable } from "@/components/admin/ProductDataTable";
import { columns } from "@/components/admin/columns";
import { ProductDialog } from "@/components/admin/ProductDialog";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Cupcake } from "@/types";

export default function AdminDashboard() {
  const { firestore } = useFirebase();
  const cupcakesCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "cupcakes") : null),
    [firestore]
  );
  const { data, isLoading } = useCollection<Cupcake>(cupcakesCollection);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline">Products</h1>
          <p className="text-muted-foreground">
            Manage your delicious cupcakes here.
          </p>
        </div>
        <ProductDialog>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Product
          </Button>
        </ProductDialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Cupcake Inventory</CardTitle>
          <CardDescription>
            A list of all cupcakes in your store.
          </CardDescription>
        </CardHeader>
        <CardContent>
           {isLoading && <div>Loading...</div>}
           {data && <ProductDataTable columns={columns} data={data} />}
        </CardContent>
      </Card>
    </div>
  );
}
