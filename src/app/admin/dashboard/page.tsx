import { getDashboardStatsAction } from "@/actions/admin-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const stats = await getDashboardStatsAction();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader><CardTitle>Active Orders</CardTitle></CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-blue-600">{stats.activeOrders}</div>
          <p className="text-muted-foreground">Orders in queue/preparing</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Low Stock Alerts</CardTitle></CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-red-600">{stats.lowStockItems}</div>
          <p className="text-muted-foreground">Items below threshold</p>
        </CardContent>
      </Card>
    </div>
  );
}
