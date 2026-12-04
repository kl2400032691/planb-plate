import { McpSwiggyAdapter } from "./mcpAdapter";
import { MockSwiggyAdapter } from "./mockAdapter";
import type { SwiggyAdapter } from "./types";

// Keep one instance, so carts and orders survive hot reloads in dev.
const store = globalThis as unknown as { __swiggyAdapter?: SwiggyAdapter };

export function getSwiggyAdapter(): SwiggyAdapter {
  if (!store.__swiggyAdapter) {
    store.__swiggyAdapter =
      process.env.SWIGGY_ADAPTER === "mcp" ? new McpSwiggyAdapter() : new MockSwiggyAdapter();
  }
  return store.__swiggyAdapter;
}