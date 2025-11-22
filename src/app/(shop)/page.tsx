import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/bakery/product-card";
import { CategoryFilter } from "@/components/bakery/category-filter";
import { StoreStatusBanner } from "@/components/bakery/status-banner";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ShopHome({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const categorySlug = params?.category;

  // 1. Fetch Settings for Banner
  const settings = await prisma.bakerySettings.findMany();
  const getVal = (key: string) => settings.find(s => s.settingKey === key)?.settingValue;
  
  const openTime = getVal('business_hours_open') || "11:00";
  const closeTime = getVal('business_hours_close') || "23:00";
  const offDays = JSON.parse(getVal('off_days') || '[]');
  
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const isClosedToday = offDays.includes(today);

  // 2. Fetch Categories
  const categories = await prisma.productCategory.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' }
  });

  // 3. Fetch Products
  const whereClause: any = { isActive: true };
  if (categorySlug) {
    whereClause.category = { slug: categorySlug };
  }

  const products = await prisma.product.findMany({
    where: whereClause,
    orderBy: { name: 'asc' },
    include: { category: true }
  });

  // 4. Serialize Products (CRITICAL STEP: Convert Decimal to Number)
  const serializedProducts = products.map(p => ({
    ...p,
    price: Number(p.price) 
  }));

  return (
    <main className="container mx-auto p-4 md:p-8">
      {/* Hero Section */}
      <header className="mb-8 text-center py-10 bg-gradient-to-b from-amber-50 to-transparent rounded-3xl">
        <h1 className="text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Dil Se Bakery</h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Artisanal breads, custom cakes, and daily pastries baked with love and tradition.
        </p>
        <div className="mt-6 flex justify-center gap-3">
           <Link href="/profile"><Button variant="outline" className="rounded-full">Track Order</Button></Link>
           <Link href="/cart"><Button className="rounded-full">View Cart</Button></Link>
        </div>
      </header>

      {/* Operational Status */}
      <StoreStatusBanner 
        openTime={openTime} 
        closeTime={closeTime} 
        isClosedToday={isClosedToday} 
      />

      {/* Filters */}
      <CategoryFilter categories={categories} />

      {/* Product Grid */}
      {serializedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {serializedProducts.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground bg-slate-50 rounded-xl border border-dashed">
          <p>No treats found in this category.</p>
          <Link href="/"><Button variant="link">Clear filters</Button></Link>
        </div>
      )}
    </main>
  );
}
