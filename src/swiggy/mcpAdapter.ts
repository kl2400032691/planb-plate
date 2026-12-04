import type { Cart, FoodOption, Order, SwiggyAdapter } from "./types";

// TODO (Day 9): map each method to the real Swiggy MCP tool once the competition
// docs confirm the tool names and auth method. Do NOT guess tool names.
function notReady(method: string): never {
  throw new Error(`McpSwiggyAdapter.${method} is not implemented yet. Set SWIGGY_ADAPTER=mock.`);
}

export class McpSwiggyAdapter implements SwiggyAdapter {
  searchFood(): Promise<FoodOption[]> {
    return notReady("searchFood");
  }
  getRestaurantMenu(): Promise<FoodOption[]> {
    return notReady("getRestaurantMenu");
  }
  searchInstamart(): Promise<FoodOption[]> {
    return notReady("searchInstamart");
  }
  buildCart(): Promise<Cart> {
    return notReady("buildCart");
  }
  placeOrder(): Promise<Order> {
    return notReady("placeOrder");
  }
  trackOrder(): Promise<Order> {
    return notReady("trackOrder");
  }
  searchDineout(): Promise<FoodOption[]> {
    return notReady("searchDineout");
  }
  bookTable(): Promise<{ bookingId: string; confirmed: boolean }> {
    return notReady("bookTable");
  }
}