import dishes from "./mockData/dishes.json";
import instamart from "./mockData/instamart.json";
import dineout from "./mockData/dineout.json";
import { logCall } from "./eventBus";
import type { Cart, CartLine, FoodOption, Loc, Order, OrderStatus, SwiggyAdapter } from "./types";
const FOOD = dishes as unknown as FoodOption[];
const INSTAMART = instamart as unknown as FoodOption[];
const DINEOUT = dineout as unknown as FoodOption[];
const ALL = [...FOOD, ...INSTAMART, ...DINEOUT];

const DELIVERY_FEE = 25;
const FREE_DELIVERY_ABOVE = 199;

const ETA_BY_STATUS: Record<OrderStatus, number> = {
  placed: 30,
  preparing: 22,
  out_for_delivery: 10,
  delivered: 0,
};

interface Options {
  latencyMs?: number; // fake network delay per call
  stepMs?: number; // time between order status changes
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const shortId = () => crypto.randomUUID().slice(0, 8);

function matches(option: FoodOption, query: string): boolean {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = [option.name, option.restaurant ?? "", ...option.tags].join(" ").toLowerCase();
  return tokens.some((t) => haystack.includes(t));
}

export class MockSwiggyAdapter implements SwiggyAdapter {
  private carts = new Map<string, Cart>();
  private orders = new Map<string, Order>();
  private latencyMs: number;
  private stepMs: number;

  constructor(options: Options = {}) {
    this.latencyMs = options.latencyMs ?? 250;
    this.stepMs = options.stepMs ?? 6000;
  }

  private call<T>(method: string, args: unknown, fn: () => T): Promise<T> {
    return logCall("mock", method, args, async () => {
      await sleep(this.latencyMs);
      return fn();
    });
  }
searchFood(q: { query: string; maxPrice?: number; veg?: boolean; location: Loc }) {
    return this.call("searchFood", q, () =>
      FOOD.filter(
        (o) =>
          matches(o, q.query) &&
          (q.maxPrice === undefined || o.price <= q.maxPrice) &&
          (!q.veg || o.veg),
      ),
    );
  }

  getRestaurantMenu(restaurantId: string) {
    return this.call("getRestaurantMenu", { restaurantId }, () =>
      FOOD.filter((o) => o.restaurant?.toLowerCase() === restaurantId.toLowerCase()),
    );
  }
searchInstamart(q: { query: string; maxPrice?: number; location: Loc }) {
    return this.call("searchInstamart", q, () =>
      INSTAMART.filter((o) => matches(o, q.query) && (q.maxPrice === undefined || o.price <= q.maxPrice)),
    );
  }
buildCart(optionIds: string[], location: Loc) {

return this.call("buildCart", { optionIds, location }, () => {  const counts = new Map<string, number>();
      for (const id of optionIds) counts.set(id, (counts.get(id) ?? 0) + 1);

      const lines: CartLine[] = [];
      let subtotal = 0;
      for (const [optionId, qty] of counts) {
        const option = ALL.find((o) => o.id === optionId);
        if (!option) throw new Error(`Unknown option: ${optionId}`);
        lines.push({ optionId, qty });
        subtotal += option.price * qty;
      }

      const fees = subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
      const cart: Cart = { cartId: `cart_${shortId()}`, lines, subtotal, fees, total: subtotal + fees };
      this.carts.set(cart.cartId, cart);
      return cart;
    });
  }

  placeOrder(cartId: string) {
    return this.call("placeOrder", { cartId }, () => {
      const cart = this.carts.get(cartId);
      if (!cart) throw new Error(`Unknown cart: ${cartId}`);

      const order: Order = {
        id: `ord_${shortId()}`,
        status: "placed",
        lines: cart.lines,
        total: cart.total,
        etaMins: ETA_BY_STATUS.placed,
      };
      this.orders.set(order.id, order);

      const steps: OrderStatus[] = ["preparing", "out_for_delivery", "delivered"];
      steps.forEach((status, i) => {
        setTimeout(() => {
          const current = this.orders.get(order.id);
          if (current) {
            current.status = status;
            current.etaMins = ETA_BY_STATUS[status];
          }
        }, this.stepMs * (i + 1));
      });

      return { ...order };
    });
  }

  trackOrder(orderId: string) {
    return this.call("trackOrder", { orderId }, () => {
      const order = this.orders.get(orderId);
      if (!order) throw new Error(`Unknown order: ${orderId}`);
      return { ...order };
    });
  }

  searchDineout(q: { partySize: number; when: string; area: string; budgetPerHead?: number }) {
    // Mock data has no area or time filtering; only budget per head is applied.
    return this.call("searchDineout", q, () =>
      DINEOUT.filter((o) => q.budgetPerHead === undefined || o.price <= q.budgetPerHead),
    );
  }

  bookTable(q: { restaurantId: string; partySize: number; when: string }) {
    return this.call("bookTable", q, () => ({
      bookingId: `bk_${shortId()}`,
      confirmed: DINEOUT.some((o) => o.id === q.restaurantId),
    }));
  }
}