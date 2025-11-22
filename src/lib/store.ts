import { atom } from "jotai";

export interface UserState {
  userId: string;
  email: string;
  role: string;
}

export const userAtom = atom<UserState | null>(null);
