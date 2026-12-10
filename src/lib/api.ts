import type { AgentContext, Intent } from "@/agent/intent";
import type { SwiggyEvent } from "@/swiggy/eventBus";
import { useActivityStore } from "./activityStore";

/** Calls the Swiggy route and logs the adapter calls to the Activity panel. */
export async function callSwiggy<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/swiggy", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json()) as { result?: T; error?: string; events?: SwiggyEvent[] };

  if (data.events?.length) useActivityStore.getState().add(data.events);
  if (!response.ok || data.result === undefined) {
    throw new Error(data.error ?? "Request failed");
  }
  return data.result;
}

/** Sends the student's typed message to the agent and gets back an intent. */
export async function callAgent(message: string, context?: AgentContext): Promise<Intent> {
  const response = await fetch("/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, context }),
  });
  const data = (await response.json()) as { intent?: Intent; error?: string };
  if (!response.ok || !data.intent) {
    throw new Error(data.error ?? "Request failed");
  }
  return data.intent;
}