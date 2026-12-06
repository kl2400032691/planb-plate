"use client";

import { useEffect, useRef } from "react";
import { OrderTracker } from "@/components/OrderTracker";
import type { FoodOption } from "@/swiggy/types";
import { CartCard } from "./CartCard";
import { MessageBubble } from "./MessageBubble";
import { OptionCards } from "./OptionCards";
import type { ChatMessage } from "./types";
import type { FindParams } from "./useChatFlow";

const QUICK: { label: string; params: FindParams }[] = [
  { label: "Show me options", params: {} },
  { label: "Cheaper (under ₹100)", params: { maxPrice: 100 } },
  { label: "Something spicy", params: { query: "spicy" } },
];

interface Props {
  messages: ChatMessage[];
  busy: boolean;
  remaining: number;
  onQuick: (label: string, params: FindParams) => void;
  onPick: (option: FoodOption) => void;
  onConfirm: (messageId: string) => void;
}

export function ChatWindow({ messages, busy, remaining, onQuick, onPick, onConfirm }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-xl border">
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((m) => {
          switch (m.kind) {
            case "text":
              return <MessageBubble key={m.id} role={m.role} text={m.text} />;
            case "options":
              return <OptionCards key={m.id} options={m.options} disabled={busy} onPick={onPick} />;
            case "cart":
              return (
                <CartCard
                  key={m.id}
                  cart={m.cart}
                  lines={m.lines}
                  remaining={remaining}
                  confirmed={m.confirmed}
                  disabled={busy}
                  onConfirm={() => onConfirm(m.id)}
                />
              );
            case "order":
              return <OrderTracker key={m.id} initial={m.order} />;
          }
        })}
        {busy && <p className="text-xs text-gray-500">Checking with Swiggy…</p>}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-2 border-t p-3">
        {QUICK.map((q) => (
          <button
            key={q.label}
            disabled={busy}
            onClick={() => onQuick(q.label, q.params)}
            className="rounded-full border border-orange-300 px-3 py-1 text-sm text-orange-700 hover:bg-orange-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 disabled:opacity-50"
          >
            {q.label}
          </button>
        ))}
      </div>
    </section>
  );
}