"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { createProductSchema } from "@/lib/validators/shop";

// --- STATS ---
export async function getDashboardStatsAction() {
  const activeOrders = await prisma.order.count({
    where: { status: { in: ["PENDING", "PREPARING"] } }
  });
  
  const lowStockItems = await prisma.product.count({
    where: { 
      isPreBaked: true,
      stock: { lte: 10 }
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

export async function updateCategoryAction(id: string, formData: FormData) {
  const name = formData.get("name") as string;
  const slug = name.toLowerCase().replace(/ /g, '-');
  
  try {
    await prisma.productCategory.update({
      where: { id },
      data: { name, slug }
    });
    revalidatePath("/admin/categories");
    return { success: true, message: "Category Updated" };
  } catch (e) {
    return { success: false, message: "Update failed" };
  }
}
