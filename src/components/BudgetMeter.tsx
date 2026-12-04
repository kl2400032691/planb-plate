import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { percentUsed, remainingBudget } from "@/domain/budget";

export function BudgetMeter({ weeklyBudget, spent }: { weeklyBudget: number; spent: number }) {
  const left = remainingBudget(weeklyBudget, spent);
  const used = percentUsed(weeklyBudget, spent);
  const barColor = used >= 90 ? "bg-red-500" : "bg-orange-500";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly budget</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-2xl font-semibold">₹{left} left</p>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-gray-200"
          role="progressbar"
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Budget used"
        >
          <div className={`h-full ${barColor}`} style={{ width: `${used}%` }} />
        </div>
        <p className="text-xs text-gray-500">
          ₹{spent} spent of ₹{weeklyBudget} this week
        </p>
      </CardContent>
    </Card>
  );
}