import { prisma } from "@/lib/prisma";

export async function validateAndReserveStock(items: { productId: string; quantity: number }[]) {
  return await prisma.$transaction(async (tx) => {
    for (const item of items) {
      const product = await tx.product.findUniqueOrThrow({ where: { id: item.productId } });
      
      if (product.isPreBaked) {
        if (product.stock < item.quantity) {
          throw new Error(`Out of Stock: ${product.name}. Available: ${product.stock}`);
        }
        
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            reservedStock: { increment: item.quantity }
          }
        });
      }
    }
  });
}
