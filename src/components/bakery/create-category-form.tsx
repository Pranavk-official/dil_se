"use client";

import { createCategoryAction } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRef } from "react";

export function CreateCategoryForm() {
  const formRef = useRef<HTMLFormElement>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const result = await createCategoryAction(formData);
      if (!result.success) throw new Error(result.message);
      return result;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      formRef.current?.reset();
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  return (
    <form 
      ref={formRef}
      action={(formData) => mutate(formData)} 
      className="space-y-4"
    >
      <Input name="name" placeholder="e.g. Bread" required />
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Creating..." : "Create"}
      </Button>
    </form>
  );
}
