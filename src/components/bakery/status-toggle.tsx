"use client";

import { Button } from "@/components/ui/button";
import { toggleActiveStatusAction } from "@/actions/crud-actions";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  id: string;
  isActive: boolean;
  type: "product" | "category";
}

export function StatusToggle({ id, isActive, type }: Props) {
  const router = useRouter();
  
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const res = await toggleActiveStatusAction(type, id, isActive);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      router.refresh();
    },
    onError: (err) => toast.error(err.message)
  });

  return (
    <Button 
      variant={isActive ? "outline" : "destructive"} 
      size="sm"
      onClick={() => mutate()}
      disabled={isPending}
      title={isActive ? "Soft Delete (Deactivate)" : "Activate"}
    >
      {isActive ? <Eye className="h-4 w-4 text-green-600" /> : <EyeOff className="h-4 w-4" />}
      <span className="ml-2">{isActive ? "Active" : "Inactive"}</span>
    </Button>
  );
}
