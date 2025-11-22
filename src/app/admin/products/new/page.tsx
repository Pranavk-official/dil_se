import { prisma } from "@/lib/prisma";
import { CreateProductForm } from "@/components/bakery/create-product-form";

export const dynamic = "force-dynamic";

export default async function AddProductPage() {
  const categories = await prisma.productCategory.findMany();

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Add New Product</h1>
      <CreateProductForm categories={categories} />
    </div>
  );
}
