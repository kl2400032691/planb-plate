export type AdapterKind = "mock" | "mcp";

export interface SwiggyEvent {
  id: string;
  timestamp: number;
  method: string;
  args: string;
  latencyMs: number;
  adapter: AdapterKind;
}

type Listener = (event: SwiggyEvent) => void;

const listeners = new Set<Listener>();
const history: SwiggyEvent[] = [];

export function subscribeSwiggyEvents(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSwiggyEventHistory(): SwiggyEvent[] {
  return [...history];
}

function summarize(args: unknown): string {
  const text = JSON.stringify(args) ?? "";
  return text.length > 80 ? text.slice(0, 77) + "..." : text;
}

/** Runs fn, then records one event (method, args, latency, adapter badge). */
export async function logCall<T>(
  adapter: AdapterKind,
  method: string,
  args: unknown,
  fn: () => Promise<T>,
): Promise<T> {
  const start = Date.now();
  try {
    return await fn();
  } finally {
    const event: SwiggyEvent = {
      id: crypto.randomUUID(),
      timestamp: start,
      method,
      args: summarize(args),
      latencyMs: Date.now() - start,
      adapter,
    };
    history.push(event);
    listeners.forEach((l) => l(event));
  }
}