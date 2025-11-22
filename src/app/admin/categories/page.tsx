import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateCategoryForm } from "@/components/bakery/create-category-form";
import { StatusToggle } from "@/components/bakery/status-toggle";
import { EditCategoryDialog } from "@/components/bakery/edit-category-dialog";
import { SearchBar } from "@/components/shared/search-bar";
import { PaginationControls } from "@/components/bakery/pagination-controls";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q || "";
  const page = Number(params?.page) || 1;
  const pageSize = 10;
  const skip = (page - 1) * pageSize;

  // FIX: Explicitly type the where clause to satisfy Prisma's QueryMode
  const whereClause: Prisma.ProductCategoryWhereInput = query ? {
    name: { contains: query, mode: 'insensitive' }
  } : {};

  const [categories, totalCount] = await Promise.all([
    prisma.productCategory.findMany({ 
      where: whereClause,
      skip,
      take: pageSize,
      orderBy: { name: 'asc' }
    }),
    prisma.productCategory.count({ where: whereClause })
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Categories</h2>
        <p className="text-muted-foreground">Organize your menu items.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Form */}
        <Card className="lg:col-span-1 h-fit shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle>Add Category</CardTitle>
            <CardDescription>Create a new section for your menu.</CardDescription>
          </CardHeader>
          <CardContent>
            <CreateCategoryForm />
          </CardContent>
        </Card>

        {/* List */}
        <Card className="lg:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle>All Categories</CardTitle>
              <CardDescription className="mt-1">Manage existing categories</CardDescription>
            </div>
            <SearchBar placeholder="Search..." className="w-48" />
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map(c => (
                    <TableRow key={c.id} className={!c.isActive ? "bg-slate-50/80" : ""}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell className="text-muted-foreground text-xs font-mono">{c.slug}</TableCell>
                      <TableCell>
                        <StatusToggle id={c.id} isActive={c.isActive} type="category" />
                      </TableCell>
                      <TableCell className="text-right">
                        <EditCategoryDialog category={c} />
                      </TableCell>
                    </TableRow>
                  ))}
                  {categories.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No categories found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            
            <PaginationControls totalCount={totalCount} pageSize={pageSize} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
