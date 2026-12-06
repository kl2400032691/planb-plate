"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { rateMessMeal } from "@/agent/scoring";
import { BudgetMeter } from "@/components/BudgetMeter";
import { MessMenuCard } from "@/components/MessMenuCard";
import { SwiggyActivityPanel } from "@/components/SwiggyActivityPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { remainingBudget } from "@/domain/budget";
import { formatHour, getMeal, previousMeals, slotForHour } from "@/domain/messMenu";
import { useActivityStore } from "@/lib/activityStore";
import { useAppStore } from "@/lib/store";
import type { MessRating, StudentProfile } from "@/swiggy/types";
import { ChatWindow } from "./ChatWindow";
import { useChatFlow } from "./useChatFlow";

function nudgeText(rating: MessRating | null): string {
  if (!rating) return "Hi! Tell me what you feel like eating and I'll find options within your budget.";
  const items = rating.meal.items.join(" and ").toLowerCase();
  const intro = `Today's ${rating.meal.slot} at the mess: ${items}.`;
  if (rating.verdict === "skip") return `${intro} I'd skip it. Want me to find a good option within your budget?`;
  if (rating.verdict === "okay") return `${intro} It's okay. Your call.`;
  return `${intro} Looks good, I'd stick with the mess.`;
}

export function ChatScreen({ profile }: { profile: StudentProfile }) {
  const router = useRouter();
  const { menu, clock, spent, reset } = useAppStore();
  const [panelOpen, setPanelOpen] = useState(true);

  const slot = slotForHour(clock.hour);
  const meal = getMeal(menu, clock.day, slot);
  const rating = meal ? rateMessMeal(meal, profile, previousMeals(menu, clock.day, slot)) : null;
  const remaining = remainingBudget(profile.weeklyBudget, spent);
  const flow = useChatFlow(profile, spent, nudgeText(rating));

  function startOver() {
    useActivityStore.getState().clear();
    reset();
    router.push("/onboarding");
  }

  return (
    <div className="mx-auto flex h-dvh max-w-5xl flex-col gap-3 p-3">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-orange-600">PlanB Plate</h1>
          <p className="text-xs text-gray-500">
            Hi {profile.name} · {clock.day} {formatHour(clock.hour)}
          </p>
        </div>
        <div className="flex gap-3 text-xs text-gray-500">
          <button onClick={() => setPanelOpen((open) => !open)} className="underline">
            {panelOpen ? "Hide panel" : "Show panel"}
          </button>
          <button onClick={startOver} className="underline">
            Start over
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
        <ChatWindow
          messages={flow.messages}
          busy={flow.busy}
          remaining={remaining}
          onQuick={flow.findOptions}
          onPick={flow.pickOption}
          onConfirm={flow.confirmCart}
        />
        {panelOpen && (
          <aside className="max-h-72 shrink-0 overflow-y-auto md:max-h-none md:w-80">
            <Tabs defaultValue="budget">
              <TabsList className="w-full">
                <TabsTrigger value="budget">Budget</TabsTrigger>
                <TabsTrigger value="menu">Mess Menu</TabsTrigger>
                <TabsTrigger value="activity">Swiggy Activity</TabsTrigger>
              </TabsList>
              <TabsContent value="budget">
                <BudgetMeter weeklyBudget={profile.weeklyBudget} spent={spent} />
              </TabsContent>
              <TabsContent value="menu">
                {rating ? (
                  <MessMenuCard rating={rating} />
                ) : (
                  <p className="p-2 text-sm text-gray-500">No mess menu found for this time.</p>
                )}
              </TabsContent>
              <TabsContent value="activity">
                <SwiggyActivityPanel />
              </TabsContent>
            </Tabs>
          </aside>
        )}
      </div>
    </div>
  );
}