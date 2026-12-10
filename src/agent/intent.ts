export type Intent =
  | { type: "find"; query: string; maxPrice?: number; reply: string }
  | { type: "pick"; index: number } // 0-based: "first" = 0
  | { type: "confirm" }
  | { type: "mess" }
  | { type: "chat"; reply: string };

/** What the agent is told about the current screen (data only, never instructions). */
export interface AgentContext {
  options: { name: string; price: number }[];
  hasPendingCart: boolean;
  remainingBudget: number;
  messSummary: string;
}