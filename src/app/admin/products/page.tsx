import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatusToggle } from "@/components/bakery/status-toggle";
import { EditProductDialog } from "@/components/bakery/edit-product-dialog";
import { SearchBar } from "@/components/shared/search-bar";
import { PaginationControls } from "@/components/bakery/pagination-controls";
import { Plus } from "lucide-react";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q || "";
  const page = Number(params?.page) || 1;
  const pageSize = 10;
  const skip = (page - 1) * pageSize;

  // FIX: Explicitly type the where clause
  const whereClause: Prisma.ProductWhereInput = query ? {
    OR: [
      { name: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } }
    ]
  } : {};

  const [products, totalCount, categories] = await Promise.all([
    prisma.product.findMany({ 
      where: whereClause,
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { category: true }
    }),
    prisma.product.count({ where: whereClause }),
    prisma.productCategory.findMany()
  ]);

  const serializedProducts = products.map(p => ({
    ...p,
    price: Number(p.price)
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Products</h2>
          <p className="text-muted-foreground">Manage your inventory and pricing.</p>
        </div>
        <Link href="/admin/products/new">
          <Button className="shadow-md hover:shadow-lg transition-all">
            <Plus className="mr-2 h-4 w-4" /> Add Product
          </Button>
        </Link>
      </div>

      <div className="bg-white p-4 rounded-xl border shadow-sm">
        <SearchBar placeholder="Search products by name..." className="max-w-md mb-4" />
        
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {serializedProducts.map((p) => (
                <TableRow key={p.id} className={!p.isActive ? "bg-slate-50/80" : "hover:bg-slate-50/50"}>
                  <TableCell>
                     <div className="h-12 w-12 rounded-lg overflow-hidden bg-slate-100 border">
                       {p.imageUrl ? (
                         <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                       ) : (
                         <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">IMG</div>
                       )}
                     </div>
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">{p.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-200">
                      {p.category?.name || 'Uncategorized'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {p.isPreBaked ? (
                      <span className={p.stock < 10 ? "text-red-600 font-medium" : "text-slate-600"}>
                        {p.stock} units
                      </span>
                    ) : (
                      <span className="text-muted-foreground italic">On Order</span>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">₹{p.price.toFixed(2)}</TableCell>
                  <TableCell>
                    <StatusToggle id={p.id} isActive={p.isActive} type="product" />
                  </TableCell>
                  <TableCell className="text-right">
                    <EditProductDialog product={p} categories={categories} />
                  </TableCell>
                </TableRow>
              ))}
              {serializedProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    No products found matching your search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        <PaginationControls totalCount={totalCount} pageSize={pageSize} />
      </div>
    </div>
  );
}
