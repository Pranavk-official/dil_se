"use client";

import { Product } from "@prisma/client";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { addToCartAction } from "@/actions/order-actions";
import { toast } from "sonner";
import { Clock, ShoppingBag } from "lucide-react";

// Define the shape of the product prop (Price is number, not Decimal)
export type SerializedProduct = Omit<Product, "price"> & { price: number };

export function ProductCard({ product }: { product: SerializedProduct }) {
  const { mutate, isPending } = useMutation({
    mutationFn: () => addToCartAction(product.id, 1),
    onSuccess: (res) => {
      if(res.success) toast.success("Added to cart!");
      else toast.error(res.message);
    },
    onError: () => toast.error("Something went wrong")
  });

  return (
    <Card className="w-full flex flex-col h-full overflow-hidden group hover:shadow-lg transition-all duration-300 border-slate-200">
      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-300">
            <ShoppingBag className="h-12 w-12" />
          </div>
        )}
        
        <div className="absolute top-2 right-2">
          {product.isPreBaked ? (
            <Badge className="bg-green-500 hover:bg-green-600">Ready to Eat</Badge>
          ) : (
            <Badge variant="secondary" className="bg-white/90 text-slate-800 backdrop-blur-sm">
              <Clock className="w-3 h-3 mr-1" /> {product.bakingTimeMinutes}m prep
            </Badge>
          )}
        </div>
      </div>

      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-lg text-slate-800 line-clamp-1">{product.name}</h3>
          <span className="font-bold text-amber-700 text-lg">
            ₹{product.price.toFixed(2)}
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <p className="text-sm text-slate-500 line-clamp-2">{product.description}</p>
      </CardContent>

      <CardFooter className="pt-0">
        <Button 
          onClick={() => mutate()} 
          disabled={isPending || (product.isPreBaked && product.stock <= 0)}
          className="w-full bg-slate-900 hover:bg-slate-800"
        >
          {isPending ? "Adding..." : (product.isPreBaked && product.stock <= 0 ? "Out of Stock" : "Add to Cart")}
        </Button>
      </CardFooter>
    </Card>
  );
}
