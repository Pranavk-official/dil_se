import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AdminNav() {
  return (
    <div className="flex gap-2 mb-8 border-b pb-4 overflow-x-auto">
      <Link href="/admin/dashboard"><Button variant="ghost">Dashboard</Button></Link>
      <Link href="/admin/orders"><Button variant="ghost">Orders</Button></Link>
      <Link href="/admin/products"><Button variant="ghost">Products</Button></Link>
      <Link href="/admin/categories"><Button variant="ghost">Categories</Button></Link>
      <Link href="/admin/settings"><Button variant="ghost">Settings</Button></Link>
    </div>
  );
}
