export type Diet = "veg" | "nonveg" | "egg";
export type Day = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
export type Slot = "breakfast" | "lunch" | "snacks" | "dinner";
export type Source = "food" | "instamart" | "dineout";
export type OrderStatus = "placed" | "preparing" | "out_for_delivery" | "delivered";

export interface Loc {
  lat: number;
  lng: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  hostel: string;
  diet: Diet;
  weeklyBudget: number;
  favourites: string[];
  dislikes: string[];
  location: Loc & { gate: string };
}

export interface MessMeal {
  day: Day;
  slot: Slot;
  items: string[];
}

export interface MessRating {
  meal: MessMeal;
  score: number;
  verdict: "good" | "okay" | "skip";
  reasons: string[];
}

export interface FoodOption {
  id: string;
  source: Source;
  name: string;
  restaurant?: string;
  price: number;
  etaMins?: number;
  rating?: number;
  veg: boolean;
  tags: string[];
  whyThis: string;
}

export interface CartLine {
  optionId: string;
  qty: number;
}

export interface Cart {
  cartId: string;
  lines: CartLine[];
  subtotal: number;
  fees: number;
  total: number;
}

export interface Order {
  id: string;
  status: OrderStatus;
  lines: CartLine[];
  total: number;
  etaMins: number;
}

export interface GroupOrder {
  id: string;
  host: string;
  members: { name: string; lines: CartLine[]; paid: boolean }[];
  deliveryFee: number;
  splitMode: "equal" | "per_item";
}

export interface SwiggyAdapter {
  searchFood(q: { query: string; maxPrice?: number; veg?: boolean; location: Loc }): Promise<FoodOption[]>;
  getRestaurantMenu(restaurantId: string): Promise<FoodOption[]>;
  searchInstamart(q: { query: string; maxPrice?: number; location: Loc }): Promise<FoodOption[]>;
  buildCart(optionIds: string[], location: Loc): Promise<Cart>;
  placeOrder(cartId: string): Promise<Order>;
  trackOrder(orderId: string): Promise<Order>;
  searchDineout(q: { partySize: number; when: string; area: string; budgetPerHead?: number }): Promise<FoodOption[]>;
  bookTable(q: { restaurantId: string; partySize: number; when: string }): Promise<{ bookingId: string; confirmed: boolean }>;
}