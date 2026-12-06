export type Intent =
  | { type: "find"; query: string; maxPrice?: number; reply: string }
  | { type: "pick"; index: number } // 0-based: "first" = 0
  | { type: "confirm" }
  | { type: "mess" }
  | { type: "chat"; reply: string };