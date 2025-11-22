import { getCartAction } from "@/actions/order-actions";
import { CartContents } from "@/components/bakery/cart-contents";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cart = await getCartAction();
  
  // Serialize Decimal to Number before passing to Client Component
  const items = cart ? cart.items.map(item => ({
    ...item,
    product: {
      ...item.product,
      price: Number(item.product.price)
    }
  })) : [];

  return <CartContents serverCartItems={items} />;
}
