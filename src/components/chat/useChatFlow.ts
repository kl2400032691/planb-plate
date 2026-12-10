"use client";

import { useRef, useState } from "react";
import type { RankedOption } from "@/agent/scoring";
import { callAgent, callSwiggy } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import type { Cart, FoodOption, Order, StudentProfile } from "@/swiggy/types";
import type { ChatMessage } from "./types";
import type { AgentContext } from "@/agent/intent";
import { remainingBudget } from "@/domain/budget";

export interface FindParams {
  query?: string;
  maxPrice?: number;
}

let counter = 0;
const nextId = () => `m${++counter}`;

export function useChatFlow(profile: StudentProfile, spent: number, intro: string) {
  const addSpend = useAppStore((s) => s.addSpend);
  const learnPreference = useAppStore((s) => s.learnPreference);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), role: "agent", kind: "text", text: intro },
  ]);
  const [busy, setBusy] = useState(false);
  const known = useRef(new Map<string, FoodOption>());
  const lastOptions = useRef<RankedOption[]>([]);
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

  async function searchOptions(params: FindParams) {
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
    lastOptions.current = options;
    say("agent", `Here are ${options.length} picks, best first. Tap one to add it to your cart.`);
    push({ id: nextId(), role: "agent", kind: "options", options });
  }

  async function findOptions(label: string, params: FindParams) {
    say("user", label);
    await searchOptions(params);
  }

  async function pickOption(option: FoodOption, announce = true) {
    if (announce) say("user", `I'll take the ${option.name}`);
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

  // The only place an order is ever placed: an explicit confirm (button or typed "confirm").
  async function confirmCart(messageId: string, announce = true) {
    const target = messages.find((m) => m.id === messageId);
    if (!target || target.kind !== "cart" || target.confirmed) return;

    const setConfirmed = (confirmed: boolean) =>
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId && m.kind === "cart" ? { ...m, confirmed } : m)),
      );

    setConfirmed(true);
    if (announce) say("user", "Confirm order");
    const order = await run(() => callSwiggy<Order>({ action: "order", cartId: target.cart.cartId }));
    if (!order) {
      setConfirmed(false); // let the student retry
      return;
    }
    const names = target.lines.map((l) => l.name);
    addSpend(order.total);
    recentNames.current.push(...names);
    say("agent", "Order placed! Here's the live status.");
    push({ id: nextId(), role: "agent", kind: "order", order, names });
  }

    function buildContext(): AgentContext {
    return {
      options: lastOptions.current.map((o) => ({ name: o.name, price: o.price })),
      hasPendingCart: messages.some((m) => m.kind === "cart" && !m.confirmed),
      remainingBudget: remainingBudget(profile.weeklyBudget, spent),
      messSummary: intro,
    };
  }

  async function sendText(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    say("user", message);
    const intent = await run(() => callAgent(message, buildContext()));
    if (!intent) return;

    switch (intent.type) {
      case "find":
        say("agent", intent.reply);
        await searchOptions({ query: intent.query, maxPrice: intent.maxPrice });
        return;
      case "pick": {
        const option = lastOptions.current[intent.index];
        if (!option) {
          say("agent", "Ask me for options first, then I can pick one for you.");
          return;
        }
        await pickOption(option, false);
        return;
      }
      case "confirm": {
        const cart = [...messages].reverse().find((m) => m.kind === "cart" && !m.confirmed);
        if (!cart) {
          say("agent", "There's nothing to confirm yet. Pick an option first.");
          return;
        }
        await confirmCart(cart.id, false);
        return;
      }
      case "mess":
        say("agent", intro);
        return;
      case "chat":
        say("agent", intent.reply);
        return;
    }
  }

  function giveFeedback(names: string[], value: "up" | "down") {
    learnPreference(value === "up" ? "like" : "dislike", names);
    say(
      "agent",
      value === "up"
        ? "Glad you liked it! I'll rank it higher next time."
        : "Noted, I'll rank it lower next time.",
    );
  }

  return { messages, busy, findOptions, sendText, pickOption, confirmCart, giveFeedback };
}