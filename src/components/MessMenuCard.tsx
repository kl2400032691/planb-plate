import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MessRating } from "@/swiggy/types";

const VERDICT_STYLE = {
  good: "bg-green-100 text-green-800",
  okay: "bg-amber-100 text-amber-800",
  skip: "bg-red-100 text-red-800",
} as const;

const VERDICT_LABEL = { good: "Good", okay: "Okay", skip: "Skip" } as const;

export function MessMenuCard({ rating }: { rating: MessRating }) {
  const { meal, score, verdict, reasons } = rating;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="capitalize">
          {meal.day} {meal.slot}
        </CardTitle>
        <Badge className={VERDICT_STYLE[verdict]}>
          {VERDICT_LABEL[verdict]} · {score}/100
        </Badge>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm">{meal.items.join(", ")}</p>
        {reasons.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-xs text-gray-500">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}