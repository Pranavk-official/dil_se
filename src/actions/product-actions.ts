"use server";

import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary";
import { createProductSchema } from "@/lib/validators/shop";
import { revalidatePath } from "next/cache";

// --- CREATE ---
export async function createProductWithImageAction(formData: FormData) {
  const imageFile = formData.get("image") as File;
  let imageUrl = "";
  
  if (imageFile && imageFile.size > 0) {
    const uploadedUrl = await uploadImage(imageFile);
    if (uploadedUrl) imageUrl = uploadedUrl;
  }

  const rawInput = {
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    isPreBaked: formData.get("isPreBaked") === "on",
    bakingTimeMinutes: formData.get("bakingTimeMinutes"),
    imageUrl: imageUrl 
  };

  const result = createProductSchema.safeParse(rawInput);
  
  if (!result.success) {
    return { success: false, message: "Invalid Data" };
  }

  try {
    await prisma.product.create({
      data: result.data
    });
    revalidatePath("/admin/products");
    return { success: true, message: "Product created" };
  } catch (e) {
    return { success: false, message: "Database Error" };
  }
}

// --- UPDATE ---
export async function updateProductWithImageAction(id: string, formData: FormData) {
  const imageFile = formData.get("image") as File;
  let imageUrl = undefined;
  
  if (imageFile && imageFile.size > 0) {
    const uploadedUrl = await uploadImage(imageFile);
    if (uploadedUrl) imageUrl = uploadedUrl;
  }

  const rawInput = {
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    isPreBaked: formData.get("isPreBaked") === "on",
    bakingTimeMinutes: formData.get("bakingTimeMinutes"),
    imageUrl: imageUrl 
  };

  const dataToUpdate: any = { ...rawInput };
  if (!imageUrl) delete dataToUpdate.imageUrl;

  try {
    await prisma.product.update({
      where: { id },
      data: dataToUpdate
    });
    revalidatePath("/admin/products");
    return { success: true, message: "Product updated" };
  } catch (e) {
    console.error(e);
    return { success: false, message: "Update Error" };
  }
}
