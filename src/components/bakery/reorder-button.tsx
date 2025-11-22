"use client";

import { Button } from "@/components/ui/button";
import { reorderAction } from "@/actions/order-actions";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function ReorderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { mutate, isPending } = useMutation({
    mutationFn: () => reorderAction(orderId),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Items added to cart!");
        router.push("/cart");
      } else {
        toast.error(res.message);
      }
    }
  });

  return (
    <Button size="sm" variant="outline" onClick={() => mutate()} disabled={isPending}>
      {isPending ? "Adding..." : "Reorder"}
    </Button>
  );
}
