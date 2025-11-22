"use client";

import { Product } from "@prisma/client";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { addToCartAction } from "@/actions/order-actions";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const { mutate, isPending } = useMutation({
    mutationFn: () => addToCartAction(product.id, 1),
    onSuccess: (res) => {
      if(res.success) toast.success("Added to cart!");
      else toast.error(res.message);
    },
    onError: () => toast.error("Something went wrong")
  });

  return (
    <Card className="w-full flex flex-col h-full">
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>{product.name}</span>
          <span className="text-lg font-bold">$ {Number(product.price).toFixed(2)}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground">{product.description}</p>
        <div className="mt-2 text-xs">
          {product.isPreBaked ? (
             <span className="text-green-600 font-medium">Ready to pickup</span>
          ) : (
             <span className="text-amber-600 font-medium">Baking time: {product.bakingTimeMinutes}m</span>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={() => mutate()} 
          disabled={isPending || (!product.isPreBaked && product.stock <= 0 && product.isPreBaked)}
          className="w-full"
        >
          {isPending ? "Adding..." : "Add to Cart"}
        </Button>
      </CardFooter>
    </Card>
  );
}
