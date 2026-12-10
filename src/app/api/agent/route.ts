import { NextResponse } from "next/server";
import { z } from "zod";
import { getIntent } from "@/agent/agent";

const contextSchema = z.object({
  options: z.array(z.object({ name: z.string().max(100), price: z.number() })).max(5),
  hasPendingCart: z.boolean(),
  remainingBudget: z.number(),
  messSummary: z.string().max(400),
});

const bodySchema = z.object({
  message: z.string().trim().min(1).max(500),
  context: contextSchema.optional(),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please type a message." }, { status: 400 });
  }
  try {
    const intent = await getIntent(parsed.data.message, parsed.data.context);
    return NextResponse.json({ intent });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}