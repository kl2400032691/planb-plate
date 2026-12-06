import type { RankedOption } from "@/agent/scoring";
import type { Cart, Order } from "@/swiggy/types";

export interface CartLineView {
  name: string;
  qty: number;
  price: number;
}

export type ChatMessage =
  | { id: string; role: "agent" | "user"; kind: "text"; text: string }
  | { id: string; role: "agent"; kind: "options"; options: RankedOption[] }
  | { id: string; role: "agent"; kind: "cart"; cart: Cart; lines: CartLineView[]; confirmed: boolean }
  | { id: string; role: "agent"; kind: "order"; order: Order; names: string[] };