import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/bakery/product-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ShopHome() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' }
  });

  return (
    <main className="container mx-auto p-4">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-slate-800">Dil Se Bakery</h1>
          <p className="text-slate-600">Freshly baked with heart.</p>
        </div>
        <div className="flex gap-2">
           <Link href="/cart"><Button variant="outline">View Cart</Button></Link>
           <Link href="/profile"><Button variant="ghost">My Orders</Button></Link>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(p => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </main>
  );
}
