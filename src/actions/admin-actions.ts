"use server";

import { prisma } from "@/lib/prisma";
import { createProductSchema } from "@/lib/validators/shop";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function createProductAction(rawInput: z.infer<typeof createProductSchema>) {
  const result = createProductSchema.safeParse(rawInput);
  if (!result.success) return { success: false, message: "Invalid Data" };
  
  try {
    await prisma.product.create({
      data: result.data
    });
    revalidatePath("/admin/products");
    return { success: true, message: "Product Created" };
  } catch (e) {
    return { success: false, message: "Database Error" };
  }
}

export async function getDashboardStatsAction() {
  const activeOrders = await prisma.order.count({
    where: { status: { in: ["PENDING", "PREPARING"] } }
  });
  
  const lowStockItems = await prisma.product.count({
    where: { 
      isPreBaked: true,
      stock: { lte: 10 } // Hardcoded threshold for now
    }
  });

  return { activeOrders, lowStockItems };
}

// --- CATEGORY ACTIONS ---
export async function createCategoryAction(formData: FormData) {
  const name = formData.get("name") as string;
  const slug = name.toLowerCase().replace(/ /g, '-');
  
  try {
    await prisma.productCategory.create({
      data: { name, slug }
    });
    revalidatePath("/admin/categories");
    return { success: true, message: "Category Created" };
  } catch (e) {
    return { success: false, message: "Category creation failed" };
  }
}
