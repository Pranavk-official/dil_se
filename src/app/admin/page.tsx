import { prisma } from "@/lib/prisma";
import { DashboardGrid } from "@/components/bakery/dashboard-grid";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // 1. Fetch Low Stock Products
  const lowStockProductsRaw = await prisma.product.findMany({
    where: { 
      isPreBaked: true,
      stock: { lte: 10 },
      isActive: true
    },
    select: { id: true, name: true, stock: true, price: true },
    take: 20 // Limit for dashboard view
  });

  // 2. Fetch Active Orders
  const activeOrdersRaw = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "PREPARING"] } },
    orderBy: { createdAt: "asc" },
    include: { user: true, items: true },
    take: 20
  });

  // 3. Fetch General Stats
  const totalCustomers = await prisma.user.count({ where: { role: 'USER' } });
  const totalProducts = await prisma.product.count({ where: { isActive: true } });

  // 4. Serialize Data (Decimal -> Number)
  const lowStockProducts = lowStockProductsRaw.map(p => ({
    ...p,
    price: Number(p.price)
  }));

  const activeOrders = activeOrdersRaw.map(o => ({
    id: o.id,
    customerName: o.user?.name || o.customerPhone,
    total: Number(o.totalAmount),
    status: o.status,
    itemsCount: o.items.reduce((acc, item) => acc + item.quantity, 0)
  }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h2>
        <p className="text-muted-foreground mt-2">
          Overview of bakery operations. Click cards for details.
        </p>
      </div>

      <DashboardGrid 
        lowStockProducts={lowStockProducts}
        activeOrders={activeOrders}
        totalCustomers={totalCustomers}
        totalProducts={totalProducts}
      />
    </div>
  );
}
