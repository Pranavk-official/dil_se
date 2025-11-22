"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingCart, User, LogOut } from "lucide-react";
import { useAtom } from "jotai";
import { userAtom } from "@/lib/store";
import { logoutAction, getSessionAction } from "@/actions/auth-actions";
import { useEffect } from "react";

export function Navbar() {
  const [user, setUser] = useAtom(userAtom);

  // Check session on mount to hydrate atom
  useEffect(() => {
    getSessionAction().then(session => {
      if (session) setUser(session);
    });
  }, [setUser]);

  const handleLogout = async () => {
    await logoutAction();
    setUser(null);
    window.location.href = "/";
  };

  return (
    <nav className="border-b bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto p-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold text-amber-700 flex items-center gap-2">
          🍞 Dil Se Bakery
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/cart">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
            </Button>
          </Link>

          {user ? (
            <>
              <Link href="/profile">
                <Button variant="ghost" className="gap-2">
                  <User className="h-4 w-4" /> {user.email.split('@')[0]}
                </Button>
              </Link>
              {user.role === 'ADMIN' && (
                <Link href="/admin/dashboard">
                  <Button variant="outline" size="sm">Admin</Button>
                </Link>
              )}
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                <LogOut className="h-5 w-5 text-red-500" />
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button>Login</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
