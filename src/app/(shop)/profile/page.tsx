import { getSessionAction } from "@/actions/auth-actions";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ReorderButton } from "@/components/bakery/reorder-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getSessionAction();
  if (!session) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: true } } }
  });

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Orders</h1>
        <span className="text-muted-foreground">{session.email}</span>
      </div>

      <div className="space-y-6">
        {orders.length === 0 && <p>No past orders found.</p>}
        
        {orders.map(order => (
          <Card key={order.id}>
            <CardHeader className="bg-slate-50 py-3">
              <div className="flex justify-between items-center">
                <div className="flex gap-2 items-center">
                  <span className="font-bold">#{order.id.slice(-6)}</span>
                  <Badge variant="outline">{order.status}</Badge>
                </div>
                <span className="text-sm text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-2 mb-4">
                {order.items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.product.name}</span>
                    <span>₹{Number(item.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center border-t pt-4">
                <span className="font-bold">Total: ₹{Number(order.totalAmount).toFixed(2)}</span>
                <ReorderButton orderId={order.id} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
