import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string(),
  quantity: z.number().min(1),
});

export const createProductSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().min(0),
  categoryId: z.string(),
  isPreBaked: z.boolean().default(true),
  bakingTimeMinutes: z.coerce.number().default(0),
  preparationTimeMinutes: z.coerce.number().default(5),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().min(10),
  pickupTime: z.string().datetime(), // ISO String
  specialInstructions: z.string().optional(),
});
