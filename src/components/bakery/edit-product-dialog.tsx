"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { ProductCategory } from "@prisma/client";
import { ProductForm, SerializedProduct } from "./product-form";

interface Props {
  product: SerializedProduct;
  categories: ProductCategory[];
}

export function EditProductDialog({ product, categories }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm"><Pencil className="h-4 w-4" /></Button>
      </DialogTrigger>
      
      {/* FULL SCREEN MODAL CLASSES */}
      <DialogContent className="w-screen h-screen max-w-none rounded-none flex flex-col p-0">
        <DialogHeader className="px-8 py-6 border-b bg-slate-50">
          <DialogTitle className="text-2xl font-bold">Edit Product: {product.name}</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto">
            <ProductForm 
              categories={categories} 
              initialData={product} 
              onSuccess={() => setOpen(false)} 
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
