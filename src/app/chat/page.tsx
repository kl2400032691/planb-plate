"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { rateMessMeal } from "@/agent/scoring";
import { BudgetMeter } from "@/components/BudgetMeter";
import { MessMenuCard } from "@/components/MessMenuCard";
import { formatHour, getMeal, previousMeals, slotForHour } from "@/domain/messMenu";
import { useAppStore, useHydrated } from "@/lib/store";
import type { MessRating } from "@/swiggy/types";

function nudgeText(rating: MessRating): string {
  const items = rating.meal.items.join(" and ").toLowerCase();
  const intro = `Today's ${rating.meal.slot} at the mess: ${items}.`;
  if (rating.verdict === "skip") return `${intro} I'd skip it. Want me to find a good option within your budget?`;
  if (rating.verdict === "okay") return `${intro} It's okay. Your call.`;
  return `${intro} Looks good, I'd stick with the mess.`;
}

export default function ChatPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { profile, menu, clock, spent, reset } = useAppStore();

  useEffect(() => {
    if (hydrated && !profile) router.replace("/onboarding");
  }, [hydrated, profile, router]);

  if (!hydrated || !profile) {
    return <p className="p-6 text-sm text-gray-500">Loading…</p>;
  }

  const slot = slotForHour(clock.hour);
  const meal = getMeal(menu, clock.day, slot);
  const rating = meal ? rateMessMeal(meal, profile, previousMeals(menu, clock.day, slot)) : null;

  function startOver() {
    reset();
    router.push("/onboarding");
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-orange-600">PlanB Plate</h1>
          <p className="text-xs text-gray-500">
            Hi {profile.name} · {clock.day} {formatHour(clock.hour)}
          </p>
        </div>
        <button onClick={startOver} className="text-xs text-gray-500 underline">
          Start over
        </button>
      </header>

      {rating ? (
        <>
          <p className="rounded-2xl bg-orange-50 p-3 text-sm">{nudgeText(rating)}</p>
          <MessMenuCard rating={rating} />
        </>
      ) : (
        <p className="text-sm text-gray-500">No mess menu found for this time.</p>
      )}

      <BudgetMeter weeklyBudget={profile.weeklyBudget} spent={spent} />
    </main>
  );
}