import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/bakery/product-form";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const product = await prisma.product.findUnique({ where: { id } });
  const categories = await prisma.productCategory.findMany();

  if (!product) return notFound();

  // Serialize Decimal to Number for Client Component
  const serializedProduct = {
    ...product,
    price: Number(product.price) // or product.price.toNumber()
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Product</h1>
      <ProductForm categories={categories} initialData={serializedProduct} />
    </div>
  );
}
