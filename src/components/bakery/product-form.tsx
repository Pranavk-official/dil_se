"use client";

import { createProductWithImageAction, updateProductWithImageAction } from "@/actions/product-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRef, useState } from "react";
import { Product, ProductCategory } from "@prisma/client";
import { useRouter } from "next/navigation";
import { ImageCropper } from "@/components/bakery/image-cropper";

export type SerializedProduct = Omit<Product, "price"> & { price: number };

interface Props {
  categories: ProductCategory[];
  initialData?: SerializedProduct | null;
  onSuccess?: () => void;
}

export function ProductForm({ categories, initialData, onSuccess }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const isEdit = !!initialData;

  // --- IMAGE CROP STATE ---
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setSelectedImage(reader.result as string);
        setShowCropper(true);
      });
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (blob: Blob) => {
    setCroppedBlob(blob);
    setShowCropper(false);
  };

  // --- MUTATION ---
  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      
      // Inject the cropped image if available
      if (croppedBlob) {
        formData.delete("image"); // Remove original raw file
        formData.append("image", croppedBlob, "product-image.jpg");
      }

      if (isEdit && initialData) {
        const res = await updateProductWithImageAction(initialData.id, formData);
        if (!res.success) throw new Error(res.message);
        return res;
      } else {
        const res = await createProductWithImageAction(formData);
        if (!res.success) throw new Error(res.message);
        return res;
      }
    },
    onSuccess: (data) => {
      toast.success(data.message);
      router.refresh();
      
      if (onSuccess) {
        onSuccess(); 
      } else if (!isEdit) {
        formRef.current?.reset();
        setCroppedBlob(null);
        setSelectedImage(null);
      }
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  return (
    <>
      <form 
        ref={formRef}
        action={(formData) => mutate(formData)} 
        className="space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Details */}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Product Name</Label>
              <Input name="name" required defaultValue={initialData?.name} placeholder="e.g. Chocolate Truffle Cake" />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Input name="description" defaultValue={initialData?.description || ""} placeholder="Rich and creamy..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price (INR)</Label>
                <Input name="price" type="number" step="0.01" required defaultValue={initialData ? initialData.price : ""} prefix="₹" />
              </div>
              <div className="space-y-2">
                <Label>Stock</Label>
                <Input name="stock" type="number" required defaultValue={initialData?.stock || 0} />
              </div>
            </div>
          </div>

          {/* Right Column: Settings & Image */}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select name="categoryId" required defaultValue={initialData?.categoryId || undefined}>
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

            <div className="flex items-center space-x-2 border p-4 rounded-lg bg-slate-50">
              <Checkbox id="isPreBaked" name="isPreBaked" defaultChecked={initialData ? initialData.isPreBaked : true} />
              <div className="grid gap-1.5 leading-none">
                <Label htmlFor="isPreBaked">Is Pre-Baked? (Ready to eat)</Label>
                <p className="text-sm text-muted-foreground">Uncheck if this item requires baking time per order.</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Baking Time (Minutes)</Label>
              <Input name="bakingTimeMinutes" type="number" defaultValue={initialData?.bakingTimeMinutes || 0} />
            </div>

            <div className="space-y-2">
              <Label>Product Image {isEdit && "(Leave empty to keep existing)"}</Label>
              <div className="flex gap-4 items-center">
                <Input 
                  ref={fileInputRef}
                  name="image" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  className="cursor-pointer"
                />
              </div>
              {croppedBlob && (
                <div className="mt-2 p-2 bg-green-50 text-green-700 border border-green-200 rounded text-sm">
                  ✅ Image cropped and ready to upload.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => onSuccess?.()}>Cancel</Button>
          <Button type="submit" className="px-8" disabled={isPending}>
            {isPending ? "Saving..." : (isEdit ? "Update Product" : "Create Product")}
          </Button>
        </div>
      </form>

      {/* Cropper Modal */}
      <ImageCropper 
        open={showCropper}
        imageSrc={selectedImage}
        onCancel={() => {
          setShowCropper(false);
          if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
        }}
        onCropComplete={handleCropComplete}
      />
    </>
  );
}
