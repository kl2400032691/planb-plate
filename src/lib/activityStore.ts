import { create } from "zustand";
import type { SwiggyEvent } from "@/swiggy/eventBus";

const MAX_EVENTS = 100;

interface ActivityState {
  events: SwiggyEvent[];
  add: (events: SwiggyEvent[]) => void;
  clear: () => void;
}

export const useActivityStore = create<ActivityState>((set) => ({
  events: [],
  // Ignore events we already have (overlapping requests can report the same one).
  add: (incoming) =>
    set((state) => {
      const seen = new Set(state.events.map((e) => e.id));
      const fresh = incoming.filter((e) => !seen.has(e.id));
      if (fresh.length === 0) return state;
      return { events: [...state.events, ...fresh].slice(-MAX_EVENTS) };
    }),
  clear: () => set({ events: [] }),
}));