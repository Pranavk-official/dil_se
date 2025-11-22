"use client";

import { useState } from "react";
import { BentoGrid, BentoCard } from "@/components/ui/bento-grid";
import { 
  ShoppingBag, 
  AlertTriangle, 
  Users, 
  TrendingUp, 
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

// --- TYPES ---
type LowStockProduct = {
  id: string;
  name: string;
  stock: number;
  price: number;
};

type ActiveOrder = {
  id: string;
  customerName: string;
  total: number;
  status: string;
  itemsCount: number;
};

interface DashboardProps {
  lowStockProducts: LowStockProduct[];
  activeOrders: ActiveOrder[];
  totalCustomers: number;
  totalProducts: number;
}

export function DashboardGrid({ 
  lowStockProducts, 
  activeOrders, 
  totalCustomers, 
  totalProducts 
}: DashboardProps) {
  
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const router = useRouter();

  // --- CONFIGURATION ---
  const features = [
    {
      id: "orders",
      name: "Active Orders",
      className: "col-span-3 lg:col-span-1",
      background: <div className="absolute right-0 top-0 h-[300px] w-[600px] opacity-10 bg-gradient-to-bl from-blue-500 to-transparent" />,
      Icon: ShoppingBag,
      description: `${activeOrders.length} orders currently being prepared.`,
      href: "/admin/orders",
      cta: "Manage Orders",
    },
    {
      id: "stock",
      name: "Low Stock Alerts",
      className: "col-span-3 lg:col-span-1",
      background: <div className="absolute right-0 top-0 h-[300px] w-[600px] opacity-10 bg-gradient-to-bl from-red-500 to-transparent" />,
      Icon: AlertTriangle,
      description: `${lowStockProducts.length} items are running low on inventory.`,
      href: "/admin/products",
      cta: "Restock Now",
    },
    {
      id: "customers",
      name: "Customer Base",
      className: "col-span-3 lg:col-span-1",
      background: <div className="absolute right-0 top-0 h-[300px] w-[600px] opacity-10 bg-gradient-to-bl from-green-500 to-transparent" />,
      Icon: Users,
      description: `${totalCustomers} registered dessert lovers.`,
      href: "/admin/settings", 
      cta: "View Settings",
    },
    {
      id: "menu",
      name: "Product Catalog",
      className: "col-span-3 lg:col-span-3",
      background: <div className="absolute right-0 top-0 h-[300px] w-[600px] opacity-10 bg-gradient-to-bl from-amber-500 to-transparent" />,
      Icon: TrendingUp,
      description: `${totalProducts} active items on the menu.`,
      href: "/admin/products",
      cta: "Update Menu",
    },
  ];

  const handleCardClick = (item: typeof features[0]) => {
    if (item.id === "orders" || item.id === "stock") {
      setSelectedFeature(item.id);
    } else {
      router.push(item.href);
    }
  };

  // --- RENDER CONTENT ---
  const renderSheetContent = () => {
    switch (selectedFeature) {
      case "stock":
        return (
          <>
            <SheetHeader className="mb-6">
              <SheetTitle className="text-2xl text-red-600 flex items-center gap-2">
                <AlertTriangle /> Low Stock Items
              </SheetTitle>
              <SheetDescription>
                The following items are below the stock threshold (10).
              </SheetDescription>
            </SheetHeader>
            <ScrollArea className="h-[80vh]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Name</TableHead>
                    <TableHead className="text-right">Current Stock</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowStockProducts.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-right font-bold text-red-600">
                        {p.stock}
                      </TableCell>
                    </TableRow>
                  ))}
                  {lowStockProducts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-muted-foreground py-4">
                        Inventory looks good!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <div className="mt-6">
                <Link href="/admin/products">
                  <Button className="w-full">Go to Products Page</Button>
                </Link>
              </div>
            </ScrollArea>
          </>
        );

      case "orders":
        return (
          <>
            <SheetHeader className="mb-6">
              <SheetTitle className="text-2xl text-blue-600 flex items-center gap-2">
                <ShoppingBag /> Active Orders
              </SheetTitle>
              <SheetDescription>
                Orders currently in Pending or Preparing state.
              </SheetDescription>
            </SheetHeader>
            <ScrollArea className="h-[80vh]">
              <div className="space-y-4">
                {activeOrders.map((order) => (
                  <div key={order.id} className="border rounded-lg p-4 shadow-sm">
                    <div className="flex justify-between mb-2">
                      <span className="font-bold">#{order.id.slice(-6)}</span>
                      <Badge variant={order.status === "PREPARING" ? "default" : "secondary"}>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-600">
                      <p>Customer: {order.customerName}</p>
                      <p>Items: {order.itemsCount}</p>
                    </div>
                    <div className="mt-3 flex justify-between items-center">
                      <span className="font-bold">₹{order.total.toFixed(2)}</span>
                      <Link href="/admin/orders">
                        <Button size="sm" variant="outline">View</Button>
                      </Link>
                    </div>
                  </div>
                ))}
                {activeOrders.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No active orders.</p>
                )}
              </div>
            </ScrollArea>
          </>
        );

      default:
        // Accessibility: Ensure a title exists even during closing animation
        return (
          <SheetHeader>
            <SheetTitle className="hidden">Details</SheetTitle>
          </SheetHeader>
        );
    }
  };

  return (
    <>
      <BentoGrid className="grid-cols-1 md:grid-cols-3">
        {features.map((item) => (
          <BentoCard
            key={item.name}
            {...item}
            onClick={() => handleCardClick(item)}
            className={item.className + " cursor-pointer hover:shadow-md transition-all"}
          />
        ))}
      </BentoGrid>

      <Sheet open={!!selectedFeature} onOpenChange={(open) => !open && setSelectedFeature(null)}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          {renderSheetContent()}
        </SheetContent>
      </Sheet>
    </>
  );
}
