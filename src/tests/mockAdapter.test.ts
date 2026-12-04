import { describe, expect, it } from "vitest";
import dishes from "@/swiggy/mockData/dishes.json";
import instamart from "@/swiggy/mockData/instamart.json";
import dineout from "@/swiggy/mockData/dineout.json";
import { MockSwiggyAdapter } from "@/swiggy/mockAdapter";
import type { FoodOption } from "@/swiggy/types";

const loc = { lat: 16.44, lng: 80.62 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("mock data", () => {
  const food = dishes as unknown as FoodOption[];
  const all = [...food, ...(instamart as unknown as FoodOption[]), ...(dineout as unknown as FoodOption[])];

  it("has enough items", () => {
    expect(food.length).toBeGreaterThanOrEqual(25);
    expect(new Set(food.map((o) => o.restaurant)).size).toBeGreaterThanOrEqual(8);
    expect(instamart.length).toBeGreaterThanOrEqual(15);
    expect(dineout.length).toBeGreaterThanOrEqual(6);
  });

  it("has the right shape, realistic prices and unique ids", () => {
    for (const o of all) {
      expect(typeof o.id).toBe("string");
      expect(typeof o.name).toBe("string");
      expect(typeof o.veg).toBe("boolean");
      expect(Array.isArray(o.tags)).toBe(true);
      expect(typeof o.whyThis).toBe("string");
      expect(o.price).toBeGreaterThanOrEqual(40);
      expect(o.price).toBeLessThanOrEqual(350);
    }
    expect(new Set(all.map((o) => o.id)).size).toBe(all.length);
  });
});

describe("MockSwiggyAdapter", () => {
  const adapter = new MockSwiggyAdapter({ latencyMs: 0, stepMs: 5 });

  it("filters by max price and veg", async () => {
    const results = await adapter.searchFood({ query: "", maxPrice: 120, veg: true, location: loc });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((o) => o.price <= 120 && o.veg)).toBe(true);
  });

  it("builds a cart whose total is subtotal plus fees", async () => {
    const items = await adapter.searchFood({ query: "", location: loc });
    const cart = await adapter.buildCart([items[0].id, items[0].id, items[1].id], loc);
    expect(cart.lines.find((l) => l.optionId === items[0].id)?.qty).toBe(2);
    expect(cart.subtotal).toBe(items[0].price * 2 + items[1].price);
    expect(cart.total).toBe(cart.subtotal + cart.fees);
  });

  it("rejects unknown items", async () => {
    await expect(adapter.buildCart(["nope"], loc)).rejects.toThrow();
  });

  it("moves an order from placed to delivered", async () => {
    const items = await adapter.searchFood({ query: "", location: loc });
    const cart = await adapter.buildCart([items[0].id], loc);
    const order = await adapter.placeOrder(cart.cartId);
    expect(order.status).toBe("placed");
    await sleep(60);
    expect((await adapter.trackOrder(order.id)).status).toBe("delivered");
  });

  it("books a known dineout venue", async () => {
    const venues = await adapter.searchDineout({ partySize: 6, when: "Sat 8 PM", area: "Vijayawada" });
    const booking = await adapter.bookTable({ restaurantId: venues[0].id, partySize: 6, when: "Sat 8 PM" });
    expect(booking.confirmed).toBe(true);
  });
});