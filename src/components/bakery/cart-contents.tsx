"use client";

import { useAtom } from "jotai";
import { userAtom, guestCartAtom } from "@/lib/store";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

// Define the interface to expect a number for price
export interface ServerCartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number; // Strictly number now
    imageUrl: string | null;
    isPreBaked: boolean;
    bakingTimeMinutes: number;
  };
}

export function CartContents({ serverCartItems }: { serverCartItems: ServerCartItem[] }) {
  const [user] = useAtom(userAtom);
  const [guestCart, setGuestCart] = useAtom(guestCartAtom);
  const [isMounted, setIsMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setIsMounted(true), []);

  // Decide which items to show (User DB items vs Guest Local items)
  // We cast guestCart items to match ServerCartItem shape if needed, 
  // but for calculation they are compatible enough (both have product.price as number)
  const items = user ? serverCartItems : guestCart;

  const total = items.reduce((acc, item) => {
    return acc + (item.product.price * item.quantity);
  }, 0);

  const removeFromGuestCart = (index: number) => {
    const newCart = [...guestCart];
    newCart.splice(index, 1);
    setGuestCart(newCart);
  };

  if (!isMounted) return <div className="p-10 text-center">Loading cart...</div>;

  if (items.length === 0) {
    return (
      <div className="container mx-auto p-10 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link href="/"><Button>Go to Menu</Button></Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Your Cart {user ? "(Member)" : "(Guest)"}</h1>
      <div className="space-y-4">
        {items.map((item, idx) => {
          return (
            <div key={idx} className="flex justify-between items-center p-4 border rounded-lg bg-white shadow-sm">
              <div>
                <h3 className="font-medium">{item.product.name}</h3>
                <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="font-bold">₹{(item.product.price * item.quantity).toFixed(2)}</div>
                {!user && (
                  <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeFromGuestCart(idx)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 pt-4 border-t flex justify-between items-center">
        <span className="text-xl font-bold">Total: ₹{total.toFixed(2)}</span>
        <Link href="/checkout"><Button size="lg">Proceed to Checkout</Button></Link>
      </div>
    </div>
  );
}
