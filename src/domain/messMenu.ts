import type { Day, MessMeal, Slot } from "@/swiggy/types";

export const DAYS: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const SLOTS: Slot[] = ["breakfast", "lunch", "snacks", "dinner"];

const SAMPLE: Record<Day, Record<Slot, string[]>> = {
  Mon: {
    breakfast: ["Idli", "Sambar", "Chutney"],
    lunch: ["Rice", "Dal", "Aloo fry", "Curd"],
    snacks: ["Tea", "Mirchi bajji", "Biscuits"],
    dinner: ["Chapati", "Paneer curry", "Rice", "Salad"],
  },
  Tue: {
    breakfast: ["Poori", "Aloo curry", "Chutney"],
    lunch: ["Rice", "Sambar", "Beans fry", "Curd"],
    snacks: ["Tea", "Punugulu", "Biscuits"],
    dinner: ["Chapati", "Egg curry", "Rice", "Salad"],
  },
  Wed: {
    breakfast: ["Upma", "Chutney", "Banana"],
    lunch: ["Rice", "Rasam", "Cabbage poriyal", "Curd"],
    snacks: ["Tea", "Samosa", "Biscuits"],
    dinner: ["Bhindi fry", "Dal"],
  },
  Thu: {
    breakfast: ["Dosa", "Sambar", "Chutney"],
    lunch: ["Rice", "Dal", "Gourd curry", "Curd"],
    snacks: ["Tea", "Veg puff", "Biscuits"],
    dinner: ["Veg fried rice", "Manchurian", "Salad"],
  },
  Fri: {
    breakfast: ["Idli", "Vada", "Sambar"],
    lunch: ["Rice", "Sambar", "Potato fry", "Curd"],
    snacks: ["Tea", "Bonda", "Biscuits"],
    dinner: ["Chapati", "Chicken curry", "Rice", "Salad"],
  },
  Sat: {
    breakfast: ["Pongal", "Chutney", "Vada"],
    lunch: ["Veg pulao", "Raita", "Papad"],
    snacks: ["Tea", "Pakoda", "Biscuits"],
    dinner: ["Paneer butter masala", "Naan", "Jeera rice", "Salad"],
  },
  Sun: {
    breakfast: ["Masala dosa", "Sambar", "Chutney"],
    lunch: ["Chicken biryani", "Raita", "Boiled egg", "Gulab jamun"],
    snacks: ["Tea", "Cake", "Biscuits"],
    dinner: ["Chapati", "Mixed veg curry", "Rice", "Curd"],
  },
};

/** The weekly menu as a flat list, ordered by day then slot. */
export function buildSampleMenu(): MessMeal[] {
  return DAYS.flatMap((day) => SLOTS.map((slot) => ({ day, slot, items: SAMPLE[day][slot] })));
}

export function getMeal(menu: MessMeal[], day: Day, slot: Slot): MessMeal | undefined {
  return menu.find((m) => m.day === day && m.slot === slot);
}

/** The meals served just before this one (used for the repeat penalty). */
export function previousMeals(menu: MessMeal[], day: Day, slot: Slot, count = 2): MessMeal[] {
  const index = menu.findIndex((m) => m.day === day && m.slot === slot);
  return index <= 0 ? [] : menu.slice(Math.max(0, index - count), index);
}

/** Which meal is "now" for a given hour (0-23) on the simulated clock. */
export function slotForHour(hour: number): Slot {
  if (hour < 10) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 18) return "snacks";
  return "dinner";
}

export function formatHour(hour: number): string {
  const suffix = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${suffix}`;
}