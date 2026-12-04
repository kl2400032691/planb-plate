import { describe, expect, it } from "vitest";
import { rankOptions, rateMessMeal } from "@/agent/scoring";
import type { FoodOption, MessMeal, StudentProfile } from "@/swiggy/types";

const profile: StudentProfile = {
  id: "s1",
  name: "Test",
  hostel: "H1",
  diet: "nonveg",
  weeklyBudget: 600,
  favourites: ["paneer", "biryani"],
  dislikes: ["bhindi"],
  location: { lat: 16.44, lng: 80.62, gate: "Gate 1" },
};

const meal = (items: string[]): MessMeal => ({ day: "Wed", slot: "dinner", items });

const opt = (o: Partial<FoodOption> & { id: string }): FoodOption => ({
  source: "food",
  name: o.id,
  restaurant: o.id,
  price: 100,
  etaMins: 30,
  rating: 4,
  veg: true,
  tags: [],
  whyThis: "test",
  ...o,
});

describe("rateMessMeal", () => {
  it("rates the demo bad day (bhindi + dal) as skip", () => {
    const r = rateMessMeal(meal(["Bhindi fry", "Dal"]), profile);
    expect(r.score).toBe(25); // 60 - 20 (dislike) - 15 (only 2 items)
    expect(r.verdict).toBe("skip");
  });

  it("rewards favourites", () => {
    const r = rateMessMeal(meal(["Paneer butter masala", "Naan", "Jeera rice", "Salad"]), profile);
    expect(r.score).toBe(75);
    expect(r.verdict).toBe("good");
  });

  it("penalises a dish repeated from the last 2 meals", () => {
    const recent = [meal(["Rice", "Sambar", "Curd"])];
    const r = rateMessMeal(meal(["Rice", "Dal", "Curd"]), profile, recent);
    expect(r.score).toBe(50);
    expect(r.verdict).toBe("okay");
  });

  it("penalises thin menus and known bad dishes once", () => {
    expect(rateMessMeal(meal(["Dal", "Rice"]), profile).score).toBe(45);
    expect(rateMessMeal(meal(["Cabbage curry", "Dal", "Rice"]), profile).score).toBe(45);
  });
});

describe("rankOptions", () => {
  const ctx = { profile, remainingBudget: 300 };

  it("returns at most 3 options", () => {
    const options = ["a", "b", "c", "d", "e"].map((id) => opt({ id }));
    expect(rankOptions(options, ctx)).toHaveLength(3);
  });

  it("filters by diet and budget", () => {
    const veg = { ...ctx, profile: { ...profile, diet: "veg" as const } };
    const options = [
      opt({ id: "chicken", veg: false }),
      opt({ id: "dal", veg: true }),
      opt({ id: "pricey", price: 500 }),
    ];
    expect(rankOptions(options, veg).map((o) => o.id)).toEqual(["dal"]);
    expect(rankOptions(options, { ...ctx, maxPrice: 50 })).toHaveLength(0);
  });

  it("ranks a favourite first", () => {
    const options = [opt({ id: "plain" }), opt({ id: "fav", tags: ["biryani"] })];
    expect(rankOptions(options, ctx)[0].id).toBe("fav");
  });

  it("does not return all picks from one restaurant", () => {
    const options = [
      opt({ id: "a1", restaurant: "A", tags: ["biryani"] }),
      opt({ id: "a2", restaurant: "A", tags: ["biryani"] }),
      opt({ id: "a3", restaurant: "A", tags: ["biryani"] }),
      opt({ id: "b1", restaurant: "B" }),
    ];
    const restaurants = new Set(rankOptions(options, ctx).map((o) => o.restaurant));
    expect(restaurants.size).toBeGreaterThan(1);
  });
});