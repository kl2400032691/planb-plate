import type { Diet, StudentProfile } from "@/swiggy/types";

const CAMPUS_LOCATION = { lat: 16.4419, lng: 80.6226, gate: "Main Gate" };

// Demo student. "bhindi" is a dislike so the Wednesday dinner rates as "skip".
export const SAMPLE_PROFILE: StudentProfile = {
  id: "demo-student",
  name: "Ananya",
  hostel: "Block C",
  diet: "nonveg",
  weeklyBudget: 600,
  favourites: ["biryani", "paneer", "dosa"],
  dislikes: ["bhindi"],
  location: CAMPUS_LOCATION,
};

// Already spent earlier this week, so the demo shows 420 rupees left.
export const SAMPLE_SPENT = 180;

export function parseList(text: string): string[] {
  return text
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function makeProfile(input: {
  name: string;
  hostel: string;
  diet: Diet;
  weeklyBudget: number;
  favourites: string;
  dislikes: string;
}): StudentProfile {
  return {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    hostel: input.hostel.trim(),
    diet: input.diet,
    weeklyBudget: input.weeklyBudget,
    favourites: parseList(input.favourites),
    dislikes: parseList(input.dislikes),
    location: CAMPUS_LOCATION,
  };
}