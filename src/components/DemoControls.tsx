"use client";

import { DAYS, SLOTS, slotForHour } from "@/domain/messMenu";
import type { Clock } from "@/lib/store";
import type { Day, Slot } from "@/swiggy/types";

const SLOT_HOURS: Record<Slot, number> = { breakfast: 8, lunch: 13, snacks: 16, dinner: 18 };

interface Props {
  clock: Clock;
  onClock: (clock: Clock) => void;
  onResetBudget: () => void;
  onRestartChat: () => void;
  onClose: () => void;
}

const BUTTON = "rounded-lg border px-3 py-1 text-xs hover:bg-gray-100";

export function DemoControls({ clock, onClock, onResetBudget, onRestartChat, onClose }: Props) {
  return (
    <div
      role="dialog"
      aria-label="Demo controls"
      className="fixed bottom-4 right-4 z-50 w-72 space-y-3 rounded-xl border bg-white p-4 text-sm text-gray-900 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <p className="font-semibold">Demo controls</p>
        <button onClick={onClose} aria-label="Close demo controls" className="text-gray-500">
          ✕
        </button>
      </div>

      <div className="flex gap-2">
        <select
          value={clock.day}
          onChange={(e) => onClock({ ...clock, day: e.target.value as Day })}
          aria-label="Day"
          className="flex-1 rounded-lg border px-2 py-1"
        >
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          value={slotForHour(clock.hour)}
          onChange={(e) => onClock({ ...clock, hour: SLOT_HOURS[e.target.value as Slot] })}
          aria-label="Meal"
          className="flex-1 rounded-lg border px-2 py-1 capitalize"
        >
          {SLOTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className={BUTTON} onClick={() => onClock({ day: "Wed", hour: 18 })}>
          Bad mess day (Wed dinner)
        </button>
        <button className={BUTTON} onClick={() => onClock({ day: "Sat", hour: 18 })}>
          Good mess day (Sat dinner)
        </button>
        <button className={BUTTON} onClick={onResetBudget}>
          Reset budget
        </button>
        <button className={BUTTON} onClick={onRestartChat}>
          Restart chat
        </button>
      </div>
      <p className="text-xs text-gray-500">Changing the day or meal restarts the chat. Press Shift+D to hide.</p>
    </div>
  );
}