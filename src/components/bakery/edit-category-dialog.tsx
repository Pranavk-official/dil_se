"use client";

import { updateCategoryAction } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { ProductCategory } from "@prisma/client";
import { useRouter } from "next/navigation";

export function EditCategoryDialog({ category }: { category: ProductCategory }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await updateCategoryAction(category.id, formData);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      setOpen(false);
      router.refresh();
    },
    onError: (err) => toast.error(err.message)
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm"><Pencil className="h-4 w-4" /></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>
        <form action={(fd) => mutate(fd)} className="space-y-4">
          <Input name="name" defaultValue={category.name} placeholder="Category Name" required />
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Updating..." : "Update"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
