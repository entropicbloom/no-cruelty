"use client";

// The shop the visitor chose: one choice for the photo and the text search, kept for the next visit.
import { useSyncExternalStore } from "react";
import { getStore, type StoreId } from "./base";

let shop: StoreId | null | undefined;
const listeners = new Set<() => void>();

function read(): StoreId | null {
  if (shop === undefined) {
    try {
      shop = (getStore(localStorage.getItem("laden") ?? "")?.id as StoreId) ?? null;
    } catch {
      shop = null; // storage switched off
    }
  }
  return shop;
}
export function setShop(next: StoreId | null) {
  shop = next;
  try {
    if (next) localStorage.setItem("laden", next);
    else localStorage.removeItem("laden");
  } catch {
    // storage switched off
  }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
/** null: no shop chosen (also in the page as delivered) */
export const useShop = () => useSyncExternalStore(subscribe, read, () => null);
