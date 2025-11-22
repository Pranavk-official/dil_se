import { prisma } from "@/lib/prisma";
import { OrderActions } from "@/components/bakery/order-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaginationControls } from "@/components/bakery/pagination-controls";
import { SearchBar } from "@/components/shared/search-bar";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.q || "";
  const pageSize = 10;
  const skip = (page - 1) * pageSize;

  // Build Where Clause
  const whereClause: any = {};
  if (query) {
    whereClause.OR = [
      { id: { contains: query, mode: 'insensitive' } }, // Search ID
      { user: { name: { contains: query, mode: 'insensitive' } } }, // Search User Name
      { customerPhone: { contains: query, mode: 'insensitive' } } // Search Phone
    ];
  }

  const [orders, totalCount] = await Promise.all([
    prisma.order.findMany({
      where: whereClause,
      skip: skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { user: true, items: { include: { product: true } } }
    }),
    prisma.order.count({ where: whereClause })
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold">Order Management</h2>
        <SearchBar placeholder="Search ID, Name, or Phone..." className="w-full sm:w-80" />
      </div>
      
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
        
        {orders.length === 0 && (
          <div className="text-center py-10 text-muted-foreground border rounded-lg bg-white">
            No orders found.
          </div>
        )}
      </div>

      <PaginationControls totalCount={totalCount} pageSize={pageSize} />
    </div>
  );
}
