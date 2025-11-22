import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatusToggle } from "@/components/bakery/status-toggle";
import { EditProductDialog } from "@/components/bakery/edit-product-dialog";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ 
    orderBy: { createdAt: 'desc' },
    include: { category: true }
  });
  
  const categories = await prisma.productCategory.findMany();

  const serializedProducts = products.map(p => ({
    ...p,
    price: Number(p.price)
  }));

  return (
    <div>
      <div className="flex justify-between mb-6 items-center">
        <h2 className="text-2xl font-bold">Products</h2>
        <Link href="/admin/products/new">
          <Button>+ Add Product</Button>
        </Link>
      </div>
      
      <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {serializedProducts.map((p) => (
              <TableRow key={p.id} className={!p.isActive ? "bg-slate-50 opacity-70" : ""}>
                <TableCell>
                   {p.imageUrl ? (
                     <img src={p.imageUrl} alt={p.name} className="w-10 h-10 object-cover rounded" />
                   ) : (
                     <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center text-xs text-slate-500">N/A</div>
                   )}
                </TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell><Badge variant="outline">{p.category?.name || 'Uncategorized'}</Badge></TableCell>
                <TableCell>{p.isPreBaked ? p.stock : '∞'}</TableCell>
                <TableCell>₹{p.price.toFixed(2)}</TableCell>
                <TableCell className="text-right flex justify-end gap-2">
                  <StatusToggle id={p.id} isActive={p.isActive} type="product" />
                  <EditProductDialog product={p} categories={categories} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
