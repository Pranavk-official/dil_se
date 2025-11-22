"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { placeOrderAction } from "@/actions/order-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BakeryTimePicker } from "@/components/bakery/time-picker";

export default function CheckoutPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [pickupTime, setPickupTime] = useState("");

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      if (!pickupTime) throw new Error("Please select a pickup time");
      
      return await placeOrderAction({
        customerName: name,
        customerPhone: phone,
        pickupTime: pickupTime,
        specialInstructions: ""
      });
    },
    onSuccess: (res) => {
      // Fix: Explicit check for 'orderId' to satisfy TypeScript
      if (res.success && "orderId" in res) {
        toast.success("Order Placed Successfully!", { description: "Order ID: " + res.orderId });
        router.push("/profile");
      } else {
        // We safely access message or provide a default
        const msg = "message" in res ? res.message : "Failed to place order";
        toast.error(String(msg));
      }
    },
    onError: (e) => toast.error(e.message)
  });

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <div className="space-y-6">
        <div>
          <label className="text-sm font-medium">Name</label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your Name" />
        </div>
        <div>
          <label className="text-sm font-medium">Phone</label>
          <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="1234567890" />
        </div>
        
        <div className="bg-slate-50 p-4 rounded-lg border">
          <BakeryTimePicker onTimeSelect={setPickupTime} />
        </div>

        <Button onClick={() => mutate()} disabled={isPending} className="w-full">
          {isPending ? "Processing..." : "Place Order"}
        </Button>
      </div>
    </div>
  );
}
