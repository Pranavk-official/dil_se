"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const settingsSchema = z.object({
  openTime: z.string(),
  closeTime: z.string(),
  offDays: z.string(), // JSON string
  minOrderTime: z.string()
});

export async function updateSettingsAction(formData: FormData) {
  const raw = {
    openTime: formData.get("business_hours_open"),
    closeTime: formData.get("business_hours_close"),
    offDays: formData.get("off_days"),
    minOrderTime: formData.get("min_order_time"),
  };

  try {
    await prisma.bakerySettings.upsert({ where: { settingKey: 'business_hours_open' }, update: { settingValue: raw.openTime as string }, create: { settingKey: 'business_hours_open', settingValue: raw.openTime as string } });
    await prisma.bakerySettings.upsert({ where: { settingKey: 'business_hours_close' }, update: { settingValue: raw.closeTime as string }, create: { settingKey: 'business_hours_close', settingValue: raw.closeTime as string } });
    await prisma.bakerySettings.upsert({ where: { settingKey: 'off_days' }, update: { settingValue: raw.offDays as string }, create: { settingKey: 'off_days', settingValue: raw.offDays as string } });
    await prisma.bakerySettings.upsert({ where: { settingKey: 'min_order_time' }, update: { settingValue: raw.minOrderTime as string }, create: { settingKey: 'min_order_time', settingValue: raw.minOrderTime as string } });
    
    revalidatePath("/admin/settings");
    return { success: true, message: "Settings Updated" };
  } catch (e) {
    return { success: false, message: "Update Failed" };
  }
}

export async function updateOrderStatusAction(orderId: string, newStatus: "PREPARING" | "READY_FOR_PICKUP" | "COMPLETED" | "CANCELLED") {
  try {
    await prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus }
    });
    revalidatePath("/admin/orders");
    return { success: true };
  } catch (e) {
    return { success: false, message: "Failed to update status" };
  }
}
