"use client";

import { Product } from "@prisma/client";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { addToCartAction, removeCartItemAction } from "@/actions/order-actions";
import { toast } from "sonner";
import { Clock, ShoppingBag, Plus, Minus, Trash2 } from "lucide-react";
import { useAtom } from "jotai";
import { userAtom, guestCartAtom } from "@/lib/store";
import { cn } from "@/lib/utils";

export type SerializedProduct = Omit<Product, "price"> & { price: number };

interface Props {
  product: SerializedProduct;
  initialQty?: number; // Qty from server (for logged in users)
}

export function ProductCard({ product, initialQty = 0 }: Props) {
  const [user] = useAtom(userAtom);
  const [guestCart, setGuestCart] = useAtom(guestCartAtom);

  // Determine current quantity based on auth state
  // If user is logged in, we rely on the server prop (refreshed via revalidatePath)
  // If guest, we check the local atom
  const guestItem = guestCart.find(i => i.productId === product.id);
  const currentQty = user ? initialQty : (guestItem?.quantity || 0);

  // --- SERVER ACTIONS (User) ---
  const { mutate: serverAdd, isPending: isAddPending } = useMutation({
    mutationFn: (qty: number) => addToCartAction(product.id, qty),
    onSuccess: (res) => {
      if (res.success) toast.success("Added to Cart"); // Generic message as requested
      else toast.error(res.message);
    },
    onError: () => toast.error("Failed to update cart")
  });

  const { mutate: serverRemove, isPending: isRemovePending } = useMutation({
    mutationFn: () => removeCartItemAction(product.id),
    onSuccess: (res) => {
      if (res.success) toast.success("Removed from Cart");
      else toast.error(res.message);
    }
  });

  const isPending = isAddPending || isRemovePending;

  // --- HANDLERS ---

  const handleIncrease = () => {
    if (user) {
      serverAdd(1);
    } else {
      // Guest Logic
      const newCart = [...guestCart];
      const idx = newCart.findIndex(i => i.productId === product.id);
      if (idx >= 0) {
        newCart[idx].quantity += 1;
      } else {
        newCart.push({ productId: product.id, quantity: 1, product });
      }
      setGuestCart(newCart);
      toast.success("Added to Cart");
    }
  };

  const handleDecrease = () => {
    if (currentQty <= 0) return;

    if (currentQty === 1) {
      // Remove Logic
      if (user) {
        serverRemove();
      } else {
        setGuestCart(guestCart.filter(i => i.productId !== product.id));
        toast.success("Removed from Cart");
      }
    } else {
      // Decrease Logic
      if (user) {
        serverAdd(-1);
      } else {
        const newCart = [...guestCart];
        const idx = newCart.findIndex(i => i.productId === product.id);
        if (idx >= 0) {
          newCart[idx].quantity -= 1;
        }
        setGuestCart(newCart);
        toast.success("Updated Cart");
      }
    }
  };

  // --- STOCK LOGIC ---
  // If pre-baked, check stock. If made-to-order, assume infinite (or handle elsewhere)
  const isStockAvailable = !product.isPreBaked || product.stock > 0;
  const canIncrease = !product.isPreBaked || (currentQty < product.stock);

  return (
    <Card className={cn(
      "w-full flex flex-col h-full overflow-hidden transition-all duration-300 border-slate-200",
      currentQty > 0 ? "ring-2 ring-amber-500/50 shadow-md" : "hover:shadow-lg"
    )}>
      <div className="relative h-48 w-full bg-slate-100 overflow-hidden group">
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
            <Badge className={product.stock > 0 ? "bg-green-500" : "bg-red-500"}>
              {product.stock > 0 ? "Ready to Eat" : "Out of Stock"}
            </Badge>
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
        {currentQty === 0 ? (
          <Button 
            onClick={handleIncrease} 
            disabled={isPending || !isStockAvailable}
            className="w-full bg-slate-900 hover:bg-slate-800"
          >
            {isPending ? "Adding..." : (!isStockAvailable ? "Out of Stock" : "Add to Cart")}
          </Button>
        ) : (
          <div className="flex items-center justify-between w-full bg-slate-100 rounded-md p-1">
            {/* DECREASE BUTTON */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDecrease}
              disabled={isPending}
              className="h-8 w-8 hover:bg-white hover:text-red-600"
            >
              {currentQty === 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
            </Button>

            {/* QUANTITY DISPLAY */}
            <span className="font-bold text-slate-900 w-8 text-center">
              {isPending ? "..." : currentQty}
            </span>

            {/* INCREASE BUTTON (Conditional) */}
            {canIncrease ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleIncrease}
                disabled={isPending}
                className="h-8 w-8 hover:bg-white hover:text-green-600"
              >
                <Plus className="h-4 w-4" />
              </Button>
            ) : (
              <div className="h-8 w-8" /> // Spacer to keep layout balanced if button hidden
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
