import { describe, expect, it } from "vitest";
import { rateMessMeal } from "@/agent/scoring";
import { percentUsed, remainingBudget } from "@/domain/budget";
import { buildSampleMenu, getMeal, previousMeals, slotForHour } from "@/domain/messMenu";
import { SAMPLE_PROFILE, SAMPLE_SPENT, parseList } from "@/domain/preferences";

describe("sample menu", () => {
  const menu = buildSampleMenu();

  it("has 28 meals (7 days x 4 slots)", () => {
    expect(menu).toHaveLength(28);
  });

  it("rates the demo Wednesday dinner as skip for the sample student", () => {
    const meal = getMeal(menu, "Wed", "dinner");
    expect(meal?.items).toEqual(["Bhindi fry", "Dal"]);
    const rating = rateMessMeal(meal!, SAMPLE_PROFILE, previousMeals(menu, "Wed", "dinner"));
    expect(rating.verdict).toBe("skip");
    expect(rating.score).toBe(25);
  });

  it("rates Saturday dinner as good", () => {
    const meal = getMeal(menu, "Sat", "dinner")!;
    expect(rateMessMeal(meal, SAMPLE_PROFILE, previousMeals(menu, "Sat", "dinner")).verdict).toBe("good");
  });
});

describe("clock and budget", () => {
  it("maps hours to meal slots", () => {
    expect(slotForHour(8)).toBe("breakfast");
    expect(slotForHour(13)).toBe("lunch");
    expect(slotForHour(16)).toBe("snacks");
    expect(slotForHour(18)).toBe("dinner");
  });

  it("computes remaining budget without going negative", () => {
    expect(remainingBudget(600, SAMPLE_SPENT)).toBe(420);
    expect(remainingBudget(600, 900)).toBe(0);
    expect(percentUsed(600, 300)).toBe(50);
  });

  it("parses comma separated lists", () => {
    expect(parseList(" Biryani, Paneer ,, DOSA ")).toEqual(["biryani", "paneer", "dosa"]);
  });
});