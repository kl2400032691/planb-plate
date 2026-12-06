import { NextResponse } from "next/server";
import { z } from "zod";
import { rankOptions } from "@/agent/scoring";
import { remainingBudget } from "@/domain/budget";
import { getSwiggyAdapter } from "@/swiggy/adapter";
import { subscribeSwiggyEvents, type SwiggyEvent } from "@/swiggy/eventBus";

const locSchema = z.object({ lat: z.number(), lng: z.number() });

const profileSchema = z.object({
  id: z.string(),
  name: z.string(),
  hostel: z.string(),
  diet: z.enum(["veg", "nonveg", "egg"]),
  weeklyBudget: z.number(),
  favourites: z.array(z.string()),
  dislikes: z.array(z.string()),
  location: locSchema.extend({ gate: z.string() }),
});

const bodySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("find"),
    profile: profileSchema,
    spent: z.number(),
    query: z.string().default(""),
    maxPrice: z.number().optional(),
    recentOrderNames: z.array(z.string()).default([]),
  }),
  z.object({ action: z.literal("cart"), optionIds: z.array(z.string()).min(1), location: locSchema }),
  z.object({ action: z.literal("order"), cartId: z.string() }),
  z.object({ action: z.literal("track"), orderId: z.string() }),
]);

type Body = z.infer<typeof bodySchema>;

async function run(body: Body) {
  const adapter = getSwiggyAdapter();
  switch (body.action) {
    case "find": {
      const { profile, spent, query, maxPrice, recentOrderNames } = body;
      const location = profile.location;
      const [food, mart] = await Promise.all([
        adapter.searchFood({ query, maxPrice, veg: profile.diet === "veg", location }),
        adapter.searchInstamart({ query, maxPrice, location }),
      ]);
      return rankOptions([...food, ...mart], {
        profile,
        remainingBudget: remainingBudget(profile.weeklyBudget, spent),
        maxPrice,
        recentOrderNames,
      });
    }
    case "cart":
      return adapter.buildCart(body.optionIds, body.location);
    case "order":
      return adapter.placeOrder(body.cartId);
    case "track":
      return adapter.trackOrder(body.orderId);
  }
}

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Collect the Swiggy calls made during this request for the Activity panel.
  const events: SwiggyEvent[] = [];
  const unsubscribe = subscribeSwiggyEvents((event) => events.push(event));
  try {
    const result = await run(parsed.data);
    return NextResponse.json({ result, events });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ error: message, events }, { status: 500 });
  } finally {
    unsubscribe();
  }
}