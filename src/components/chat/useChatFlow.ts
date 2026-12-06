"use client";

import { useRef, useState } from "react";
import type { RankedOption } from "@/agent/scoring";
import { callSwiggy } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import type { Cart, FoodOption, Order, StudentProfile } from "@/swiggy/types";
import type { ChatMessage } from "./types";

export interface FindParams {
  query?: string;
  maxPrice?: number;
}

let counter = 0;
const nextId = () => `m${++counter}`;

export function useChatFlow(profile: StudentProfile, spent: number, intro: string) {
  const addSpend = useAppStore((s) => s.addSpend);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), role: "agent", kind: "text", text: intro },
  ]);
  const [busy, setBusy] = useState(false);
  const known = useRef(new Map<string, FoodOption>());
  const recentNames = useRef<string[]>([]);

  const push = (message: ChatMessage) => setMessages((prev) => [...prev, message]);
  const say = (role: "agent" | "user", text: string) =>
    push({ id: nextId(), role, kind: "text", text });

  async function run<T>(fn: () => Promise<T>): Promise<T | undefined> {
    setBusy(true);
    try {
      return await fn();
    } catch (err) {
      say("agent", err instanceof Error ? `Sorry, that failed: ${err.message}` : "Sorry, something went wrong.");
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  async function findOptions(label: string, params: FindParams) {
    say("user", label);
    const options = await run(() =>
      callSwiggy<RankedOption[]>({
        action: "find",
        profile,
        spent,
        recentOrderNames: recentNames.current,
        ...params,
      }),
    );
    if (!options) return;
    if (options.length === 0) {
      say("agent", "I couldn't find anything for that within your budget. Want to try a different ask?");
      return;
    }
    options.forEach((o) => known.current.set(o.id, o));
    say("agent", `Here are ${options.length} picks, best first. Tap one to add it to your cart.`);
    push({ id: nextId(), role: "agent", kind: "options", options });
  }

  async function pickOption(option: FoodOption) {
    say("user", `I'll take the ${option.name}`);
    const cart = await run(() =>
      callSwiggy<Cart>({ action: "cart", optionIds: [option.id], location: profile.location }),
    );
    if (!cart) return;
    const lines = cart.lines.map((line) => {
      const o = known.current.get(line.optionId);
      return { name: o?.name ?? line.optionId, qty: line.qty, price: o?.price ?? 0 };
    });
    say("agent", "Cart ready. Check the total, then confirm.");
    push({ id: nextId(), role: "agent", kind: "cart", cart, lines, confirmed: false });
  }

  // The only place an order is ever placed: the student taps Confirm.
  async function confirmCart(messageId: string) {
    const target = messages.find((m) => m.id === messageId);
    if (!target || target.kind !== "cart" || target.confirmed) return;

    const setConfirmed = (confirmed: boolean) =>
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId && m.kind === "cart" ? { ...m, confirmed } : m)),
      );

    setConfirmed(true);
    say("user", "Confirm order");
    const order = await run(() => callSwiggy<Order>({ action: "order", cartId: target.cart.cartId }));
    if (!order) {
      setConfirmed(false); // let the student retry
      return;
    }
    addSpend(order.total);
    recentNames.current.push(...target.lines.map((l) => l.name));
    say("agent", "Order placed! Here's the live status.");
    push({ id: nextId(), role: "agent", kind: "order", order });
  }

  return { messages, busy, findOptions, pickOption, confirmCart };
}