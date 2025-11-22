import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateCategoryForm } from "@/components/bakery/create-category-form";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await prisma.productCategory.findMany({ orderBy: { name: 'asc' }});

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Create Form (Client Component) */}
      <Card className="md:col-span-1 h-fit">
        <CardHeader><CardTitle>Add Category</CardTitle></CardHeader>
        <CardContent>
          <CreateCategoryForm />
        </CardContent>
      </Card>

      {/* List (Server Rendered) */}
      <Card className="md:col-span-2">
        <CardHeader><CardTitle>All Categories</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow><TableHead>Name</TableHead><TableHead>Slug</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {categories.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.slug}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
