"use server";

import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary";
import { createProductSchema } from "@/lib/validators/shop";
import { revalidatePath } from "next/cache";

export async function createProductWithImageAction(formData: FormData) {
  // 1. Handle Image Upload First
  const imageFile = formData.get("image") as File;
  let imageUrl = "";
  
  if (imageFile && imageFile.size > 0) {
    const uploadedUrl = await uploadImage(imageFile);
    if (uploadedUrl) imageUrl = uploadedUrl;
  }

  // 2. Parse other data
  const rawInput = {
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    isPreBaked: formData.get("isPreBaked") === "on",
    bakingTimeMinutes: formData.get("bakingTimeMinutes"),
    imageUrl: imageUrl // Inject the Cloudinary URL
  };

  const result = createProductSchema.safeParse(rawInput);
  
  if (!result.success) {
    return { success: false, message: "Invalid Data: " + JSON.stringify(result.error.flatten()) };
  }

  try {
    await prisma.product.create({
      data: result.data
    });
    revalidatePath("/admin/products");
    return { success: true, message: "Product created successfully" };
  } catch (e) {
    console.error(e);
    return { success: false, message: "Database Error" };
  }
}
