import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/bakery/product-card";
import { CategoryFilter } from "@/components/bakery/category-filter";
import { StoreStatusBanner } from "@/components/bakery/status-banner";
import { SearchBar } from "@/components/shared/search-bar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getCartAction } from "@/actions/order-actions";

export const dynamic = "force-dynamic";

export default async function ShopHome({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const categorySlug = params?.category;
  const query = params?.q || "";

  // 1. Fetch Data Parallel
  const [settingsList, categories, products, userCart] = await Promise.all([
    prisma.bakerySettings.findMany(),
    prisma.productCategory.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' }
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        AND: [
          categorySlug ? { category: { slug: categorySlug } } : {},
          query ? {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } }
            ]
          } : {}
        ]
      },
      orderBy: { name: 'asc' },
      include: { category: true }
    }),
    getCartAction()
  ]);

  // 2. Process Settings
  const getVal = (key: string) => settingsList.find(s => s.settingKey === key)?.settingValue;
  const openTime = getVal('business_hours_open') || "11:00";
  const closeTime = getVal('business_hours_close') || "23:00";
  const offDays = JSON.parse(getVal('off_days') || '[]');
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const isClosedToday = offDays.includes(today);

  // 3. Cart Map
  const cartQtyMap = new Map<string, number>();
  if (userCart) {
    userCart.items.forEach(item => cartQtyMap.set(item.productId, item.quantity));
  }

  // 4. Serialize
  const serializedProducts = products.map(p => ({
    ...p,
    price: Number(p.price)
  }));

  return (
    <main className="container mx-auto p-4 md:p-8">
      <header className="mb-8 text-center py-10 bg-gradient-to-b from-amber-50 to-transparent rounded-3xl">
        <h1 className="text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Dil Se Bakery</h1>
        <div className="mt-6 flex flex-col sm:flex-row justify-center items-center gap-3">
          <SearchBar placeholder="Search for treats..." className="w-full sm:w-96" />
          <div className="flex gap-2 mt-2 sm:mt-0">
            <Link href="/profile"><Button variant="outline" className="rounded-full">Track Order</Button></Link>
            <Link href="/cart"><Button className="rounded-full">View Cart</Button></Link>
          </div>
        </div>
      </header>

      <StoreStatusBanner openTime={openTime} closeTime={closeTime} isClosedToday={isClosedToday} />
      <CategoryFilter categories={categories} />

      {serializedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {serializedProducts.map(p => (
            <ProductCard key={p.id} product={p} initialQty={cartQtyMap.get(p.id) || 0} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground bg-slate-50 rounded-xl border border-dashed">
          <p>No treats found matching &quot;{query}&quot;</p>
          <Link href="/"><Button variant="link">Clear filters</Button></Link>
        </div>
      )}
    </main>
  );
}
