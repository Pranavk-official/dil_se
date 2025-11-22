"use server";

import { prisma } from "@/lib/prisma";
import { validateAndReserveStock } from "@/lib/business-logic/stock";
import { calculateReadyTime } from "@/lib/business-logic/queue";
import { getSessionAction } from "@/actions/auth-actions";
import { checkoutSchema } from "@/lib/validators/shop";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withRedisLock } from "@/lib/redis";

// ... Reorder Logic ...
export async function reorderAction(orderId: string) {
  const session = await getSessionAction();
  if (!session) return { success: false, message: "Unauthorized" };

  try {
    const oldOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });

    if (!oldOrder || oldOrder.userId !== session.userId) {
      return { success: false, message: "Order not found" };
    }

    let cart = await prisma.cart.findUnique({ where: { userId: session.userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: session.userId } });
    }

    for (const item of oldOrder.items) {
       await prisma.cartItem.upsert({
        where: { cartId_productId: { cartId: cart.id, productId: item.productId } },
        update: { quantity: { increment: item.quantity } },
        create: { cartId: cart.id, productId: item.productId, quantity: item.quantity }
      });
    }

    revalidatePath("/cart");
    return { success: true, message: "Items added to cart" };
  } catch (e) {
    return { success: false, message: "Reorder failed" };
  }
}

export async function addToCartAction(productId: string, quantity: number) {
  const session = await getSessionAction();
  if (!session) return { success: false, message: "Please login first" };

  try {
    let cart = await prisma.cart.findUnique({ where: { userId: session.userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: session.userId } });
    }

    await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      update: { quantity: { increment: quantity } },
      create: { cartId: cart.id, productId, quantity }
    });

    revalidatePath("/cart");
    return { success: true, message: "Added to cart" };
  } catch (e) {
    return { success: false, message: "Failed to add item" };
  }
}

export async function getCartAction() {
  const session = await getSessionAction();
  if (!session) return null;

  return await prisma.cart.findUnique({
    where: { userId: session.userId },
    include: { 
      items: { 
        include: { product: true },
        orderBy: { createdAt: 'asc' }
      } 
    }
  });
}

export async function placeOrderAction(rawInput: z.infer<typeof checkoutSchema>) {
  const session = await getSessionAction();
  if (!session) return { success: false, message: "Unauthorized" };

  const result = checkoutSchema.safeParse(rawInput);
  if (!result.success) return { success: false, message: "Invalid Input" };

  const { pickupTime, customerPhone, specialInstructions } = result.data;

  // 1. Get Cart
  const cart = await prisma.cart.findUnique({
    where: { userId: session.userId },
    include: { items: { include: { product: true } } }
  });

  if (!cart || cart.items.length === 0) return { success: false, message: "Cart is empty" };

  // 2. Validate Stock
  try {
    await validateAndReserveStock(
      cart.items.map(i => ({ productId: i.productId, quantity: i.quantity }))
    );
  } catch (error: any) {
    return { success: false, message: error.message || "Stock validation failed" };
  }

  // 🚑 CRITICAL: Concurrency Lock
  // We wrap the Queue Calculation AND Order Creation in a distributed lock.
  // This ensures only ONE order is calculating its "Ready Time" at any given millisecond.
  // Lock Key: "bakery_queue_lock"
  // TTL: 5 seconds (fail-safe if server crashes mid-operation)
  
  try {
    return await withRedisLock("bakery_queue_lock", 5, async () => {
      
      // 3. Calculate Queue (Safe inside lock)
      const maxBakingTime = Math.max(...cart.items.map(i => i.product.bakingTimeMinutes));
      const { queueStartTime, estimatedReadyTime } = await calculateReadyTime(maxBakingTime);

      // 4. Transaction
      const order = await prisma.$transaction(async (tx) => {
        const newOrder = await tx.order.create({
          data: {
            userId: session.userId,
            status: "PENDING",
            totalAmount: cart.items.reduce((acc, item) => acc + (Number(item.product.price) * item.quantity), 0),
            shippingAddress: "Pickup",
            customerPhone,
            specialInstructions,
            pickupTime: pickupTime,
            estimatedReadyTime: estimatedReadyTime,
            queueStartTime: queueStartTime,
            items: {
              create: cart.items.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                price: item.product.price
              }))
            }
          }
        });

        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        return newOrder;
      });
      
      revalidatePath("/profile");
      return { success: true, orderId: order.id };
    });

  } catch (e: any) {
    console.error(e);
    return { success: false, message: e.message || "Order placement failed" };
  }
}

// --- MERGE GUEST CART ---
export async function mergeGuestCartAction(guestItems: { productId: string; quantity: number }[]) {
  const session = await getSessionAction();
  if (!session) return { success: false, message: "Unauthorized" };

  try {
    // Get or Create Cart
    let cart = await prisma.cart.findUnique({ where: { userId: session.userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: session.userId } });
    }

    // Transaction to upsert all items
    await prisma.$transaction(async (tx) => {
      for (const item of guestItems) {
        await tx.cartItem.upsert({
          where: { cartId_productId: { cartId: cart.id, productId: item.productId } },
          // If exists, add to existing quantity
          update: { quantity: { increment: item.quantity } },
          // If new, create
          create: { cartId: cart.id, productId: item.productId, quantity: item.quantity }
        });
      }
    });

    revalidatePath("/cart");
    return { success: true, message: "Cart merged successfully" };
  } catch (e) {
    console.error(e);
    return { success: false, message: "Failed to merge cart" };
  }
}

// --- REMOVE ITEM ---
export async function removeCartItemAction(productId: string) {
  const session = await getSessionAction();
  if (!session) return { success: false, message: "Unauthorized" };

  try {
    const cart = await prisma.cart.findUnique({ where: { userId: session.userId } });
    if (!cart) return { success: false, message: "Cart not found" };

    await prisma.cartItem.delete({
      where: { cartId_productId: { cartId: cart.id, productId } }
    });

    revalidatePath("/");
    revalidatePath("/cart");
    return { success: true, message: "Removed from cart" };
  } catch (e) {
    return { success: false, message: "Failed to remove item" };
  }
}
