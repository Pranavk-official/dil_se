import { prisma } from "@/lib/prisma";
import { OrderActions } from "@/components/bakery/order-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaginationControls } from "@/components/bakery/pagination-controls";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>; // Next.js 15+ searchParams is async
}) {
  // Handle async params
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const pageSize = 10;
  const skip = (page - 1) * pageSize;

  // Fetch Data
  const [orders, totalCount] = await Promise.all([
    prisma.order.findMany({
      skip: skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { user: true, items: { include: { product: true } } }
    }),
    prisma.order.count()
  ]);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Order Management</h2>
      
      <div className="space-y-4">
        {orders.map(order => (
          <Card key={order.id}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">#{order.id.slice(-6)} - {order.user?.name || order.customerPhone}</CardTitle>
                <Badge variant={order.status === 'PENDING' ? 'secondary' : 'default'}>{order.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground mb-4">
                Pickup: {new Date(order.pickupTime).toLocaleString()}
              </div>
              
              <OrderActions orderId={order.id} status={order.status} />
              
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination Controls */}
      <PaginationControls totalCount={totalCount} pageSize={pageSize} />
    </div>
  );
}
