import { getCartAction } from "@/actions/order-actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cart = await getCartAction();

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto p-10 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link href="/"><Button>Go to Menu</Button></Link>
      </div>
    );
  }

  const total = cart.items.reduce((acc, item) => acc + (Number(item.product.price) * item.quantity), 0);

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>
      <div className="space-y-4">
        {cart.items.map(item => (
          <div key={item.id} className="flex justify-between items-center p-4 border rounded-lg">
            <div>
              <h3 className="font-medium">{item.product.name}</h3>
              <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
            </div>
            <div className="font-bold">$ {Number(item.product.price) * item.quantity}</div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 pt-4 border-t flex justify-between items-center">
        <span className="text-xl font-bold">Total: $ {total.toFixed(2)}</span>
        <Link href="/checkout"><Button size="lg">Proceed to Checkout</Button></Link>
      </div>
    </div>
  );
}
