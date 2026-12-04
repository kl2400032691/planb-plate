"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildSampleMenu } from "@/domain/messMenu";
import { SAMPLE_PROFILE, SAMPLE_SPENT, makeProfile } from "@/domain/preferences";
import { useAppStore } from "@/lib/store";
import type { Diet } from "@/swiggy/types";

const DIETS: { value: Diet; label: string }[] = [
  { value: "veg", label: "Veg" },
  { value: "egg", label: "Egg" },
  { value: "nonveg", label: "Non-veg" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const [name, setName] = useState("");
  const [hostel, setHostel] = useState("");
  const [diet, setDiet] = useState<Diet>("veg");
  const [budget, setBudget] = useState("600");
  const [favourites, setFavourites] = useState("");
  const [dislikes, setDislikes] = useState("");

  const valid = name.trim() !== "" && hostel.trim() !== "" && Number(budget) > 0;

  function submit() {
    const profile = makeProfile({
      name,
      hostel,
      diet,
      weeklyBudget: Number(budget),
      favourites,
      dislikes,
    });
    completeOnboarding(profile, buildSampleMenu(), 0);
    router.push("/chat");
  }

  function startWithSample() {
    completeOnboarding(SAMPLE_PROFILE, buildSampleMenu(), SAMPLE_SPENT);
    router.push("/chat");
  }

  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <h1 className="text-2xl font-bold text-orange-600">Tell us about you</h1>

      <label className="block space-y-1 text-sm font-medium">
        Name
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      </label>

      <label className="block space-y-1 text-sm font-medium">
        Hostel
        <Input value={hostel} onChange={(e) => setHostel(e.target.value)} placeholder="e.g. Block C" />
      </label>

      <fieldset className="space-y-1">
        <legend className="text-sm font-medium">Diet</legend>
        <div className="flex gap-2">
          {DIETS.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setDiet(d.value)}
              aria-pressed={diet === d.value}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
                diet === d.value ? "border-orange-500 bg-orange-50 font-medium" : "border-gray-300"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block space-y-1 text-sm font-medium">
        Weekly budget for outside food (₹)
        <Input type="number" min={1} value={budget} onChange={(e) => setBudget(e.target.value)} />
      </label>

      <label className="block space-y-1 text-sm font-medium">
        Favourite cuisines or dishes (comma separated)
        <Input
          value={favourites}
          onChange={(e) => setFavourites(e.target.value)}
          placeholder="biryani, paneer, dosa"
        />
      </label>

      <label className="block space-y-1 text-sm font-medium">
        Dishes you dislike (comma separated)
        <Input value={dislikes} onChange={(e) => setDislikes(e.target.value)} placeholder="bhindi, cabbage" />
      </label>

      <p className="rounded-lg bg-gray-100 p-3 text-xs text-gray-600">
        Mess menu: we use a sample weekly menu for now. Photo upload comes later.
      </p>

      <Button
        onClick={submit}
        disabled={!valid}
        className="w-full bg-orange-500 text-white hover:bg-orange-600"
      >
        Continue
      </Button>
      <Button onClick={startWithSample} variant="outline" className="w-full">
        Use sample details (fast demo)
      </Button>
    </main>
  );
}