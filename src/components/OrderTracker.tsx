"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { callSwiggy } from "@/lib/api";
import type { Order, OrderStatus } from "@/swiggy/types";

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "placed", label: "Order placed" },
  { status: "preparing", label: "Preparing" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

interface Props {
  initial: Order;
  onFeedback?: (value: "up" | "down") => void;
}

export function OrderTracker({ initial, onFeedback }: Props) {
  const [order, setOrder] = useState(initial);
  const [rated, setRated] = useState(false);

  useEffect(() => {
    if (order.status === "delivered") return;
    const timer = setInterval(async () => {
      try {
        setOrder(await callSwiggy<Order>({ action: "track", orderId: initial.id }));
      } catch {
        clearInterval(timer);
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [initial.id, order.status]);

  const current = STEPS.findIndex((s) => s.status === order.status);

  function rate(value: "up" | "down") {
    setRated(true);
    onFeedback?.(value);
  }

  return (
    <Card className="gap-2 py-4">
      <CardContent className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="font-medium">Order {order.id.slice(-6)}</span>
          <span className="text-gray-500">
            {order.status === "delivered" ? "Enjoy your meal!" : `Arriving in about ${order.etaMins} min`}
          </span>
        </div>
        <ol className="space-y-1">
          {STEPS.map((step, index) => (
            <li
              key={step.status}
              className={`flex items-center gap-2 text-sm ${index <= current ? "text-gray-900" : "text-gray-400"}`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${index <= current ? "bg-orange-500" : "bg-gray-300"}`}
              />
              {step.label}
            </li>
          ))}
        </ol>
        {order.status === "delivered" && onFeedback && (
          <div className="flex items-center gap-2 border-t pt-3 text-sm">
            {rated ? (
              <span className="text-gray-500">Thanks for the feedback!</span>
            ) : (
              <>
                <span>How was it?</span>
                <button
                  onClick={() => rate("up")}
                  aria-label="Thumbs up"
                  className="rounded-full border px-3 py-1 hover:bg-green-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                >
                  👍
                </button>
                <button
                  onClick={() => rate("down")}
                  aria-label="Thumbs down"
                  className="rounded-full border px-3 py-1 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                >
                  👎
                </button>
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}