import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateCategoryForm } from "@/components/bakery/create-category-form";
import { StatusToggle } from "@/components/bakery/status-toggle";
import { EditCategoryDialog } from "@/components/bakery/edit-category-dialog";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await prisma.productCategory.findMany({ orderBy: { name: 'asc' }});

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Create Form */}
      <Card className="md:col-span-1 h-fit">
        <CardHeader><CardTitle>Add Category</CardTitle></CardHeader>
        <CardContent>
          <CreateCategoryForm />
        </CardContent>
      </Card>

      {/* List */}
      <Card className="md:col-span-2">
        <CardHeader><CardTitle>All Categories</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map(c => (
                <TableRow key={c.id} className={!c.isActive ? "bg-slate-50" : ""}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.slug}</TableCell>
                  <TableCell className="text-right flex justify-end gap-2">
                    <StatusToggle id={c.id} isActive={c.isActive} type="category" />
                    <EditCategoryDialog category={c} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
