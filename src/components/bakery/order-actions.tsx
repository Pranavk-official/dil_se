"use client";

import { updateOrderStatusAction } from "@/actions/settings-actions";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function OrderActions({ orderId, status }: { orderId: string, status: string }) {
  const router = useRouter();

  const { mutate, isPending } = useMutation({
    mutationFn: async (newStatus: "PREPARING" | "READY_FOR_PICKUP" | "COMPLETED" | "CANCELLED") => {
      const result = await updateOrderStatusAction(orderId, newStatus);
      if (!result.success) throw new Error(result.message);
      return result;
    },
    onSuccess: () => {
      toast.success("Order status updated");
      router.refresh();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update status");
    }
  });

  return (
    <div className="flex gap-2 mt-2">
      <Button 
        size="sm" 
        variant="outline" 
        disabled={status !== 'PENDING' || isPending}
        onClick={() => mutate("PREPARING")}
      >
        Start Prep
      </Button>
      <Button 
        size="sm" 
        variant="outline" 
        disabled={status !== 'PREPARING' || isPending}
        onClick={() => mutate("READY_FOR_PICKUP")}
      >
        Mark Ready
      </Button>
      <Button 
        size="sm" 
        variant="default" 
        disabled={status !== 'READY_FOR_PICKUP' || isPending}
        onClick={() => mutate("COMPLETED")}
      >
        Complete
      </Button>
    </div>
  );
}
