"use client";

import { createProductWithImageAction } from "@/actions/product-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRef } from "react";
import { ProductCategory } from "@prisma/client";

interface Props {
  categories: ProductCategory[];
}

export function CreateProductForm({ categories }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const result = await createProductWithImageAction(formData);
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
      className="space-y-6 border p-6 rounded-lg bg-white shadow-sm"
    >
      <div className="space-y-2">
        <Label>Product Name</Label>
        <Input name="name" required placeholder="Chocolate Cake" />
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Input name="description" placeholder="Rich and creamy..." />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Price ($)</Label>
          <Input name="price" type="number" step="0.01" required />
        </div>
        <div className="space-y-2">
          <Label>Stock</Label>
          <Input name="stock" type="number" required defaultValue="0" />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Select name="categoryId" required>
            <SelectTrigger>
              <SelectValue placeholder="Select Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-2 border p-4 rounded">
        <Checkbox id="isPreBaked" name="isPreBaked" defaultChecked />
        <div className="grid gap-1.5 leading-none">
          <Label htmlFor="isPreBaked">Is Pre-Baked? (Ready to eat)</Label>
          <p className="text-sm text-muted-foreground">Uncheck if this item requires baking time per order.</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Baking Time (Minutes)</Label>
        <Input name="bakingTimeMinutes" type="number" defaultValue="0" />
        <p className="text-xs text-muted-foreground">Only applies if item is NOT pre-baked.</p>
      </div>

      <div className="space-y-2">
        <Label>Product Image</Label>
        <Input name="image" type="file" accept="image/*" />
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Creating..." : "Create Product"}
      </Button>
    </form>
  );
}
