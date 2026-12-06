import type { RankedOption } from "@/agent/scoring";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const SOURCE_LABEL = { food: "Food", instamart: "Instamart", dineout: "Dineout" } as const;

interface Props {
  options: RankedOption[];
  disabled: boolean;
  onPick: (option: RankedOption) => void;
}

export function OptionCards({ options, disabled, onPick }: Props) {
  return (
    <ol className="space-y-2">
      {options.map((o, index) => (
        <li key={o.id}>
          <Card className="gap-2 py-4">
            <CardContent className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-2 font-medium">
                    <span
                      role="img"
                      aria-label={o.veg ? "Veg" : "Non-veg"}
                      className={`inline-block h-3 w-3 shrink-0 rounded-sm border-2 ${
                        o.veg ? "border-green-600 bg-green-500" : "border-red-600 bg-red-500"
                      }`}
                    />
                    {index + 1}. {o.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {o.restaurant ?? "Instamart"} · {o.etaMins ?? "-"} min
                  </p>
                </div>
                <p className="font-semibold">₹{o.price}</p>
              </div>
              <p className="text-sm text-gray-700">{o.whyThis}</p>
              <div className="flex items-center justify-between">
                <Badge variant="outline">{SOURCE_LABEL[o.source]}</Badge>
                <Button
                  size="sm"
                  disabled={disabled}
                  onClick={() => onPick(o)}
                  className="bg-orange-500 text-white hover:bg-orange-600"
                >
                  Pick
                </Button>
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ol>
  );
}