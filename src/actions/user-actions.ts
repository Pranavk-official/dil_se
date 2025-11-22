"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { getSessionAction } from "@/actions/auth-actions";

// --- GET USERS (Read) ---
export async function getUsersAction({
  page = 1,
  query = "",
  pageSize = 10
}: {
  page?: number;
  query?: string;
  pageSize?: number;
}) {
  const session = await getSessionAction();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const skip = (page - 1) * pageSize;

  // Logic Change: Force filter to only show 'USER' role
  const whereClause: any = {
    role: "USER", // Exclude admins
    ...(query ? {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
        { phone: { contains: query, mode: 'insensitive' } },
      ]
    } : {})
  };

  try {
    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        skip,
        take: pageSize,
        orderBy: { lastActive: 'desc' },
        include: { _count: { select: { orders: true } } }
      }),
      prisma.user.count({ where: whereClause })
    ]);

    return { users, totalCount };
  } catch (e) {
    console.error("Failed to fetch users", e);
    throw new Error("Failed to fetch users");
  }
}

// --- UPDATE ROLE (Update) ---
export async function updateUserRoleAction(userId: string, newRole: Role) {
  const session = await getSessionAction();
  if (!session || session.role !== "ADMIN") {
    return { success: false, message: "Unauthorized" };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: newRole }
    });
    revalidatePath("/admin/users");
    return { success: true, message: "User role updated" };
  } catch (e) {
    return { success: false, message: "Failed to update role" };
  }
}

// --- DELETE USER (Delete) ---
export async function deleteUserAction(userId: string) {
  const session = await getSessionAction();
  if (!session || session.role !== "ADMIN") {
    return { success: false, message: "Unauthorized" };
  }

  try {
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin/users");
    return { success: true, message: "User deleted" };
  } catch (e) {
    return { success: false, message: "Failed to delete user" };
  }
}
