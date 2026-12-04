import type { FoodOption, MessMeal, MessRating, StudentProfile } from "@/swiggy/types";

export const DEFAULT_BAD_DISHES = ["gourd", "cabbage"];
const MAX_PRICE = 350;

const norm = (s: string) => s.trim().toLowerCase();
const includesAny = (text: string, words: string[]) =>
  words.some((w) => norm(w) !== "" && text.includes(norm(w)));
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Mess meal rating, 0-100, as defined in section 9 of the spec. */
export function rateMessMeal(
  meal: MessMeal,
  profile: StudentProfile,
  recentMeals: MessMeal[] = [],
  badDishes: string[] = DEFAULT_BAD_DISHES,
): MessRating {
  let score = 60;
  const reasons: string[] = [];
  const items = meal.items.map(norm);

  for (const item of items) {
    if (includesAny(item, profile.favourites)) {
      score += 15;
      reasons.push(`${item} is one of your favourites`);
    }
    if (includesAny(item, profile.dislikes)) {
      score -= 20;
      reasons.push(`you dislike ${item}`);
    }
  }

  const recentItems = new Set(recentMeals.slice(-2).flatMap((m) => m.items.map(norm)));
  if (items.some((i) => recentItems.has(i))) {
    score -= 10;
    reasons.push("repeated from your last meals");
  }

  const thin = items.length < 3;
  const bad = items.some((i) => includesAny(i, badDishes));
  if (thin || bad) {
    score -= 15;
    reasons.push(thin ? "very few items on the menu" : "includes a usually disliked dish");
  }

  score = clamp(score, 0, 100);
  const verdict = score >= 70 ? "good" : score >= 45 ? "okay" : "skip";
  return { meal, score, verdict, reasons };
}

export interface RankContext {
  profile: StudentProfile;
  remainingBudget: number;
  maxPrice?: number;
  recentOrderNames?: string[];
}

export type RankedOption = FoodOption & { score: number };

function dietOk(option: FoodOption, diet: StudentProfile["diet"]): boolean {
  if (diet === "veg") return option.veg;
  if (diet === "egg") return option.veg || option.tags.includes("egg");
  return true;
}

function preferenceMatch(option: FoodOption, profile: StudentProfile): number {
  const text = [option.name, option.restaurant ?? "", ...option.tags].join(" ").toLowerCase();
  if (includesAny(text, profile.dislikes)) return 0;
  if (includesAny(text, profile.favourites)) return 1;
  return 0.5;
}

function pickDiverse(sorted: RankedOption[], limit: number): RankedOption[] {
  const key = (o: RankedOption) => o.restaurant ?? o.name;
  const picked: RankedOption[] = [];
  const usedKeys = new Set<string>();

  for (const o of sorted) {
    if (picked.length >= limit) break;
    if (!usedKeys.has(key(o))) {
      picked.push(o);
      usedKeys.add(key(o));
    }
  }
  for (const o of sorted) {
    if (picked.length >= limit) break;
    if (!picked.includes(o)) picked.push(o);
  }

  // Avoid all picks coming from the same source (food / instamart / dineout).
  if (picked.length === limit && picked.every((o) => o.source === picked[0].source)) {
    const other = sorted.find((o) => o.source !== picked[0].source);
    if (other) picked[picked.length - 1] = other;
  }
  return picked.sort((a, b) => b.score - a.score);
}

/** Option ranking from section 9 of the spec. Returns the top 3. */
export function rankOptions(options: FoodOption[], ctx: RankContext, limit = 3): RankedOption[] {
  const maxPrice = ctx.maxPrice ?? Infinity;
  const cap = Math.min(ctx.remainingBudget, ctx.maxPrice ?? MAX_PRICE);
  const recent = (ctx.recentOrderNames ?? []).map(norm);

  const scored = options
    .filter(
      (o) => dietOk(o, ctx.profile.diet) && o.price <= ctx.remainingBudget && o.price <= maxPrice,
    )
    .map((o): RankedOption => {
      const timesOrdered = recent.filter((n) => n === norm(o.name)).length;
      const novelty = timesOrdered === 0 ? 1 : timesOrdered === 1 ? 0.5 : 0;
      const value = cap > 0 ? clamp(1 - o.price / cap, 0, 1) : 0;
      const ratingNorm = (o.rating ?? 3.5) / 5;
      const etaNorm = 1 - clamp(o.etaMins ?? 30, 0, 60) / 60;
      const score =
        0.35 * preferenceMatch(o, ctx.profile) +
        0.25 * value +
        0.2 * ratingNorm +
        0.1 * etaNorm +
        0.1 * novelty;
      return { ...o, score };
    })
    .sort((a, b) => b.score - a.score);

  return pickDiverse(scored, limit);
}