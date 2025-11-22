import { ProductCardSkeleton } from "@/components/bakery/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function ShopLoading() {
  return (
    <main className="container mx-auto p-4 md:p-8">
      <header className="mb-8 text-center py-10 bg-gradient-to-b from-slate-50 to-transparent rounded-3xl">
        <Skeleton className="h-12 w-64 mx-auto mb-4" />
        <div className="mt-6 flex justify-center gap-3">
           <Skeleton className="h-10 w-32 rounded-full" />
           <Skeleton className="h-10 w-32 rounded-full" />
        </div>
      </header>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-24 rounded-full flex-shrink-0" />
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
}
