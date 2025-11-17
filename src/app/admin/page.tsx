import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCupcakes } from "@/lib/mock-data";
import { ProductDataTable } from "@/components/admin/ProductDataTable";
import { columns } from "@/components/admin/columns";
import { ProductDialog } from "@/components/admin/ProductDialog";

export default async function AdminDashboard() {
  const data = await getCupcakes();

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
          <ProductDataTable columns={columns} data={data} />
        </CardContent>
      </Card>
    </div>
  );
}
