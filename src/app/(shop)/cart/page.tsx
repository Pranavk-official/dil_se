import { getCartAction } from "@/actions/order-actions";
import { CartContents } from "@/components/bakery/cart-contents";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cart = await getCartAction();
  // Even if null, pass empty array, Client Component handles guest logic
  const items = cart ? cart.items : [];

  return <CartContents serverCartItems={items} />;
}
