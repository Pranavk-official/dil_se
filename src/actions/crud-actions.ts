"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// --- GENERIC SOFT DELETE / TOGGLE ---
export async function toggleActiveStatusAction(
  type: "product" | "category",
  id: string,
  currentStatus: boolean
) {
  try {
    if (type === "product") {
      await prisma.product.update({
        where: { id },
        data: { isActive: !currentStatus }
      });
      revalidatePath("/admin/products");
    } else {
      await prisma.productCategory.update({
        where: { id },
        data: { isActive: !currentStatus }
      });
      revalidatePath("/admin/categories");
    }
    return { success: true, message: "Status updated" };
  } catch (e) {
    return { success: false, message: "Failed to update status" };
  }
}

// --- CATEGORY DELETE (Hard Delete if unused, else fail) ---
export async function deleteCategoryAction(id: string) {
  try {
    await prisma.productCategory.delete({ where: { id } });
    revalidatePath("/admin/categories");
    return { success: true, message: "Category deleted" };
  } catch (e) {
    return { success: false, message: "Cannot delete category (It might contain products)" };
  }
}
