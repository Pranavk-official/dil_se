"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  ListTree, 
  Settings, 
  LogOut,
  ChefHat,
  Users
} from "lucide-react";
import { logoutAction } from "@/actions/auth-actions";
import { useSetAtom } from "jotai";
import { userAtom } from "@/lib/store";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: ListTree },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const setUser = useSetAtom(userAtom);

  const handleLogout = async () => {
    await logoutAction();
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <aside className="w-72 bg-slate-950 text-slate-100 flex flex-col h-screen sticky top-0 shadow-xl hidden md:flex">
      <div className="p-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3 tracking-tight">
          <div className="bg-amber-600 p-2 rounded-lg">
            <ChefHat className="h-6 w-6 text-white" />
          </div>
          Admin
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.href === "/admin" 
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
          
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-4 px-4 py-6 text-base font-medium rounded-xl transition-all",
                  isActive 
                    ? "bg-amber-600/10 text-amber-500 hover:bg-amber-600/20 hover:text-amber-500 border border-amber-600/20" 
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive ? "text-amber-500" : "text-slate-500")} />
                {item.label}
              </Button>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-800 bg-slate-900/50">
        <Button 
          variant="ghost" 
          className="w-full gap-3 justify-start text-red-400 hover:text-red-300 hover:bg-red-950/30" 
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" /> 
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
