"use client";

import { Badge } from "@/components/ui/badge";
import { useActivityStore } from "@/lib/activityStore";

export function SwiggyActivityPanel() {
  const events = useActivityStore((s) => s.events);

  if (events.length === 0) {
    return <p className="p-2 text-sm text-gray-500">No Swiggy calls yet. Ask for options to see them here.</p>;
  }

  const recent = [...events].reverse().slice(0, 30);
  return (
    <ul className="space-y-2">
      {recent.map((e) => (
        <li key={e.id} className="rounded-lg border p-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono font-medium">{e.method}</span>
            <Badge variant={e.adapter === "mcp" ? "default" : "outline"}>{e.adapter}</Badge>
          </div>
          <p className="mt-1 break-all text-gray-500">{e.args}</p>
          <p className="mt-1 text-gray-400">
            {new Date(e.timestamp).toLocaleTimeString()} · {e.latencyMs} ms
          </p>
        </li>
      ))}
    </ul>
  );
}