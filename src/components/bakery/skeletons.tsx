import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BentoGrid } from "@/components/ui/bento-grid";
import { cn } from "@/lib/utils";

// Matches src/components/bakery/product-card.tsx
export function ProductCardSkeleton() {
  return (
    <Card className="w-full h-full border-slate-200 flex flex-col overflow-hidden">
      {/* Image Area */}
      <div className="h-48 w-full bg-slate-100 relative p-4">
        <Skeleton className="h-full w-full rounded-none" />
        {/* Badge position */}
        <div className="absolute top-2 right-2">
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>

      {/* Header: Title + Price */}
      <CardHeader className="pb-2 space-y-0 flex flex-row justify-between items-start gap-2">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-6 w-1/4" />
      </CardHeader>

      {/* Description */}
      <CardContent className="flex-grow">
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </CardContent>

      {/* Footer: Button */}
      <CardFooter className="pt-0">
        <Skeleton className="h-10 w-full rounded-md" />
      </CardFooter>
    </Card>
  );
}

// Matches Admin Tables (Products/Categories)
export function AdminTableSkeleton() {
  return (
    <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
      <div className="p-4 border-b flex justify-between items-center bg-slate-50/50">
        <Skeleton className="h-9 w-64" /> {/* Search bar */}
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-9" />
        </div>
      </div>
      <div className="p-0">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[80px]"><Skeleton className="h-4 w-12" /></TableHead>
              <TableHead><Skeleton className="h-4 w-24" /></TableHead>
              <TableHead><Skeleton className="h-4 w-20" /></TableHead>
              <TableHead><Skeleton className="h-4 w-16" /></TableHead>
              <TableHead><Skeleton className="h-4 w-16" /></TableHead>
              <TableHead className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {/* Image thumbnail */}
                <TableCell>
                  <Skeleton className="h-12 w-12 rounded-lg" />
                </TableCell>
                {/* Name */}
                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                {/* Category Badge */}
                <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                {/* Stock */}
                <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                {/* Price */}
                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                {/* Actions */}
                <TableCell className="text-right flex justify-end gap-2 items-center h-16">
                  <Skeleton className="h-8 w-20 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="p-4 border-t flex justify-end">
        <Skeleton className="h-8 w-48" />
      </div>
    </div>
  );
}

// Matches Bento Grid Dashboard
export function DashboardSkeleton() {
  const skeletonItems = [
    "col-span-3 lg:col-span-1", // Active Orders
    "col-span-3 lg:col-span-1", // Low Stock
    "col-span-3 lg:col-span-1", // Customers
    "col-span-3 lg:col-span-3", // Product Catalog (Wide)
  ];

  return (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-10 w-48 mb-2" />
        <Skeleton className="h-5 w-96" />
      </div>

      {/* Using the actual BentoGrid component container */}
      <BentoGrid className="grid-cols-1 md:grid-cols-3">
        {skeletonItems.map((className, i) => (
          <div
            key={i}
            className={cn(
              // Duplicate Magic UI BentoCard styles for seamless loading state
              "group relative flex flex-col justify-between overflow-hidden rounded-xl",
              "bg-background [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)]",
              "dark:bg-background dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset] dark:[border:1px_solid_rgba(255,255,255,.1)]",
              className
            )}
          >
            {/* Mock Content */}
            <div className="pointer-events-none z-10 flex flex-col gap-4 p-6">
              <Skeleton className="h-12 w-12 rounded-md" /> {/* Icon */}
              <div className="space-y-2">
                <Skeleton className="h-6 w-32" /> {/* Title */}
                <Skeleton className="h-4 w-full" /> {/* Desc Line 1 */}
                <Skeleton className="h-4 w-2/3" />  {/* Desc Line 2 */}
              </div>
            </div>

            {/* Mock CTA Button position */}
            <div className="p-6 pt-0">
              <Skeleton className="h-9 w-28 rounded-md" />
            </div>

            {/* Mock Background decoration */}
            <div className="pointer-events-none absolute inset-0 z-0">
              <Skeleton className="h-full w-full opacity-5" />
            </div>
          </div>
        ))}
      </BentoGrid>
    </div>
  );
}
