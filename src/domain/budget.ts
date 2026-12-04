export function remainingBudget(weeklyBudget: number, spent: number): number {
  return Math.max(0, weeklyBudget - spent);
}

export function percentUsed(weeklyBudget: number, spent: number): number {
  if (weeklyBudget <= 0) return 100;
  return Math.min(100, Math.round((spent / weeklyBudget) * 100));
}