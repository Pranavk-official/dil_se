import { prisma } from "@/lib/prisma";
import { addMinutes } from "date-fns";

export async function calculateReadyTime(bakingTimeRequired: number) {
  const activeOrders = await prisma.order.findMany({
    where: { status: { in: ['PENDING', 'PREPARING'] } },
    orderBy: { estimatedReadyTime: 'desc' },
    take: 1
  });

  const now = new Date();
  let queueStartTime = now;
  if (activeOrders.length > 0) {
    const lastOrderFinish = activeOrders[0].estimatedReadyTime;
    if (lastOrderFinish > now) {
      queueStartTime = lastOrderFinish;
    }
  }

  const estimatedReadyTime = addMinutes(queueStartTime, bakingTimeRequired);
  return { queueStartTime, estimatedReadyTime };
}
