import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export interface UserState {
  userId: string;
  email: string;
  role: string;
}

export interface GuestCartItem {
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    isPreBaked: boolean;
    bakingTimeMinutes: number;
  };
}

// Global User Atom (Memory)
export const userAtom = atom<UserState | null>(null);

// Guest Cart Atom (LocalStorage persistence)
export const guestCartAtom = atomWithStorage<GuestCartItem[]>("guest_cart", []);
