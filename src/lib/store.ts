"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Day, MessMeal, StudentProfile } from "@/swiggy/types";

export interface Clock {
  day: Day;
  hour: number;
}

interface AppState {
  profile: StudentProfile | null;
  menu: MessMeal[];
  clock: Clock;
  spent: number;
  completeOnboarding: (profile: StudentProfile, menu: MessMeal[], spent: number) => void;
  addSpend: (amount: number) => void;
  setSpent: (amount: number) => void;
  learnPreference: (kind: "like" | "dislike", terms: string[]) => void;
  setClock: (clock: Clock) => void;
  reset: () => void;
}

// Simulated "now": Wednesday, 6 PM (the bad-menu evening used in the demo).
const DEFAULT_CLOCK: Clock = { day: "Wed", hour: 18 };

const union = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profile: null,
      menu: [],
      clock: DEFAULT_CLOCK,
      spent: 0,
      completeOnboarding: (profile, menu, spent) => set({ profile, menu, spent }),
      addSpend: (amount) => set((state) => ({ spent: state.spent + amount })),
      setSpent: (amount) => set({ spent: amount }),
      // Thumbs up adds a dish to favourites, thumbs down to dislikes (never both).
      learnPreference: (kind, terms) =>
        set((state) => {
          if (!state.profile) return state;
          const clean = terms.map((t) => t.trim().toLowerCase()).filter(Boolean);
          const { favourites, dislikes } = state.profile;
          return {
            profile: {
              ...state.profile,
              favourites:
                kind === "like" ? union(favourites, clean) : favourites.filter((t) => !clean.includes(t)),
              dislikes:
                kind === "dislike" ? union(dislikes, clean) : dislikes.filter((t) => !clean.includes(t)),
            },
          };
        }),
      setClock: (clock) => set({ clock }),
      reset: () => set({ profile: null, menu: [], clock: DEFAULT_CLOCK, spent: 0 }),
    }),
    { name: "planb-plate" },
  ),
);

/** True once the page has mounted in the browser (avoids server/browser mismatch). */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}