"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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
  onSend: (text: string) => void;
  onPick: (option: FoodOption) => void;
  onConfirm: (messageId: string) => void;
  onFeedback: (names: string[], value: "up" | "down") => void;
}

export function ChatWindow({ messages, busy, remaining, onQuick, onSend, onPick, onConfirm, onFeedback }: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim() || busy) return;
    onSend(draft);
    setDraft("");
  }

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
              return (
                <OrderTracker
                  key={m.id}
                  initial={m.order}
                  onFeedback={(value) => onFeedback(m.names, value)}
                />
              );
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
      <form onSubmit={submit} className="flex gap-2 border-t p-3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type e.g. something cheaper and spicy"
          aria-label="Message"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
}