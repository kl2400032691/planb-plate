import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Cart } from "@/swiggy/types";
import type { CartLineView } from "./types";

interface Props {
  cart: Cart;
  lines: CartLineView[];
  remaining: number;
  confirmed: boolean;
  disabled: boolean;
  onConfirm: () => void;
}

export function CartCard({ cart, lines, remaining, confirmed, disabled, onConfirm }: Props) {
  const after = remaining - cart.total;
  return (
    <Card className="gap-2 py-4">
      <CardContent className="space-y-2 text-sm">
        {lines.map((line) => (
          <div key={line.name} className="flex justify-between">
            <span>
              {line.qty} × {line.name}
            </span>
            <span>₹{line.price * line.qty}</span>
          </div>
        ))}
        <div className="flex justify-between text-gray-600">
          <span>Delivery</span>
          <span>{cart.fees === 0 ? "Free" : `₹${cart.fees}`}</span>
        </div>
        <div className="flex justify-between border-t pt-2 font-semibold">
          <span>Total</span>
          <span>₹{cart.total}</span>
        </div>
        <p className={`text-xs ${after >= 0 ? "text-gray-500" : "text-red-600"}`}>
          {after >= 0
            ? `₹${after} left this week after this order`
            : `This goes ₹${-after} over your weekly budget`}
        </p>
        <Button
          onClick={onConfirm}
          disabled={disabled || confirmed}
          className="w-full bg-orange-500 text-white hover:bg-orange-600"
        >
          {confirmed ? "Confirmed" : "Confirm order"}
        </Button>
      </CardContent>
    </Card>
  );
}