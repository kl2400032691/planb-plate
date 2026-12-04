# PlanB Plate: Project Build Spec

> Hand this whole file to Claude (ideally Claude Code, saved as `CLAUDE.md` or `PROJECT_SPEC.md` in an empty repo) and say:
> **"Read PROJECT_SPEC.md fully. Then build Phase 0 and Phase 1 exactly as specified. Stop after each phase and show me what to run."**

---

## 1. What we are building

**PlanB Plate** is an AI agent (chat-first web app) for hostel students in India. It knows the hostel mess menu, spots the bad-menu days, and proactively helps the student decide what to order from **Swiggy Food**, **Instamart** or **Dineout**, within their budget. It also handles group orders for a hostel floor and weekend group dining.

This is a prototype for the **Swiggy "Food for Thought 2.0"** competition. It must:
- Demonstrate ONE clean end-to-end user journey (see section 6).
- Use **Swiggy MCP capabilities** wherever relevant (see section 8).
- Be recordable as a short video walkthrough (a simulated prototype is acceptable).
- Never be published on a public platform (competition rule). Keep the repo private and do not deploy publicly.

### The insight (to be validated on campus)
Hostel students have a fixed mess whose quality varies by day. On bad-menu days they make ad hoc, expensive, repetitive or group-argument-driven ordering decisions. No product links the mess menu to ordering behaviour.

### Business case in one paragraph
PlanB Plate turns the mess menu into a predictable demand signal. This raises order frequency (roughly 2 to 3 extra orders per student per month), makes Swiggy the owner of the daily "what do I eat" decision, enables kitchen and delivery pre-positioning and batching, and opens revenue through sponsored placement on bad-mess days and a subscription that bundles free delivery.

---

## 2. Non-negotiable constraints

1. **MCP tool names are not known yet.** Do NOT hard-code guesses. Build a thin **Swiggy adapter layer** with a stable internal interface (section 8). Ship two implementations: `MockSwiggyAdapter` (default, works offline) and `McpSwiggyAdapter` (a stub wired to the real MCP once tool names are confirmed). Switching is one env variable: `SWIGGY_ADAPTER=mock|mcp`.
2. **The demo must work with zero network** using the mock adapter and a mock LLM mode, so the video can always be recorded.
3. **No real payments, no real user data.** All orders are simulated unless the real MCP is connected.
4. **Keep the code clean and small.** Prefer clarity over cleverness. No unused abstractions.
5. **Every agent suggestion shows 3 ranked options**, never a single forced pick (builds trust).
6. **Show the MCP activity** in a side panel ("Swiggy Activity") so judges can see which capabilities are called.

---

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14+ (App Router) + TypeScript | One repo for UI and API routes |
| Styling | Tailwind CSS + shadcn/ui | Fast, clean UI |
| LLM | Anthropic API (Claude) through a server route | Agent reasoning and tool use |
| Agent | Anthropic tool-use loop, written by hand (no heavy framework) | Transparent and easy to explain |
| State | Zustand (client) + in-memory/JSON store (server) | No database needed for the demo |
| Validation | Zod | Typed tool inputs and outputs |
| OCR (optional, Phase 3) | Claude vision on the menu photo | No extra service |
| Testing | Vitest for adapter and agent-logic unit tests | Keeps the core reliable |

Env variables (`.env.local`, never committed):
```
ANTHROPIC_API_KEY=
SWIGGY_ADAPTER=mock
LLM_MODE=live        # live | mock
```

---

## 4. Repository structure

```
planb-plate/
├─ CLAUDE.md                     # copy of this spec (or pointer to it)
├─ .env.local.example
├─ package.json
├─ src/
│  ├─ app/
│  │  ├─ page.tsx                # landing → onboarding or chat
│  │  ├─ onboarding/page.tsx
│  │  ├─ chat/page.tsx           # main experience
│  │  ├─ group/[id]/page.tsx     # shareable group-order page
│  │  └─ api/
│  │     ├─ agent/route.ts       # POST: runs the agent loop (streams)
│  │     ├─ menu/route.ts        # GET/POST mess menu
│  │     └─ group/route.ts       # group order create/join/split
│  ├─ agent/
│  │  ├─ systemPrompt.ts
│  │  ├─ tools.ts                # tool schemas exposed to the LLM
│  │  ├─ runAgent.ts             # tool-use loop
│  │  ├─ scoring.ts              # deterministic mess-day rating + option ranking
│  │  └─ mockLlm.ts              # scripted responses for offline demo
│  ├─ swiggy/
│  │  ├─ types.ts                # internal interface and domain types
│  │  ├─ adapter.ts              # picks adapter from env
│  │  ├─ mockAdapter.ts
│  │  ├─ mcpAdapter.ts           # stub, TODO map to real MCP tools
│  │  └─ mockData/               # restaurants.json, dishes.json, instamart.json, dineout.json
│  ├─ domain/
│  │  ├─ messMenu.ts             # parse and store weekly menu
│  │  ├─ budget.ts               # weekly/monthly budget math
│  │  ├─ preferences.ts
│  │  └─ groupOrder.ts           # create, join, split bill
│  ├─ components/
│  │  ├─ chat/                   # ChatWindow, MessageBubble, OptionCards
│  │  ├─ SwiggyActivityPanel.tsx # live MCP call log
│  │  ├─ BudgetMeter.tsx
│  │  ├─ MessMenuCard.tsx
│  │  ├─ OrderTracker.tsx
│  │  └─ GroupSplit.tsx
│  ├─ lib/ (utils, zustand store, constants)
│  └─ tests/
└─ README.md
```

---

## 5. Domain model (TypeScript)

```ts
type Diet = "veg" | "nonveg" | "egg";

interface StudentProfile {
  id: string;
  name: string;
  hostel: string;
  diet: Diet;
  weeklyBudget: number;        // INR for outside food
  favourites: string[];        // cuisines or dishes
  dislikes: string[];
  location: { lat: number; lng: number; gate: string };
}

interface MessMeal {
  day: "Mon"|"Tue"|"Wed"|"Thu"|"Fri"|"Sat"|"Sun";
  slot: "breakfast"|"lunch"|"snacks"|"dinner";
  items: string[];
}

interface MessRating {           // produced by scoring.ts, deterministic
  meal: MessMeal;
  score: number;                 // 0-100 against this student's preferences
  verdict: "good" | "okay" | "skip";
  reasons: string[];
}

interface FoodOption {
  id: string;
  source: "food" | "instamart" | "dineout";
  name: string;                  // dish, item or restaurant
  restaurant?: string;
  price: number;
  etaMins?: number;
  rating?: number;
  veg: boolean;
  tags: string[];
  whyThis: string;               // one line, shown to the student
}

interface CartLine { optionId: string; qty: number; }
interface Order { id: string; status: "placed"|"preparing"|"out_for_delivery"|"delivered"; lines: CartLine[]; total: number; etaMins: number; }

interface GroupOrder {
  id: string;
  host: string;
  members: { name: string; lines: CartLine[]; paid: boolean }[];
  deliveryFee: number;
  splitMode: "equal" | "per_item";
}
```

---

## 6. The one demo journey (build this first and perfect it)

1. **Onboarding (about 60 s):** name, hostel, diet, weekly budget, favourite cuisines, and the mess menu (upload a photo, or tap "Use sample menu").
2. **Home/chat opens with a proactive nudge** (simulated clock set to 6:00 PM on a bad day):
   *"Tonight's mess is bhindi and dal. I'd skip it. Want a ₹110 option?"*
   Shows the Mess Menu card with the rating ("skip") and the Budget meter (for example ₹420 left this week).
3. **Three ranked option cards** (mix of Food and Instamart, each with price, ETA and a one-line "why this"). Student can tap one, or ask "cheaper" or "something spicy" (the agent re-ranks).
4. **Cart and confirm:** the agent builds the cart through the Swiggy adapter, shows the total against the budget, and the student confirms.
5. **Order tracking:** simulated status progression (placed → preparing → out for delivery → delivered) in the OrderTracker, with the Swiggy Activity panel showing each call.
6. **Feedback loop:** "Was it worth it?" thumbs up or down. This updates preferences and is acknowledged by the agent ("Got it, fewer paneer dishes").
7. **Group case:** the student taps "Order with my floor". The agent creates a shareable group link. Teammates (simulated) add items. The agent shows the split bill and places one combined order.
8. **Weekend extension:** the agent suggests a Dineout table for the group ("6 people, Saturday 8 PM, 20% off off-peak") and books it through the adapter.

Success definition: steps 2 to 7 run smoothly from a cold start in under 3 minutes with the mock adapter.

---

## 7. Agent design

### Principle
**Deterministic code decides, the LLM explains and converses.** Ratings, budget math and ranking live in `scoring.ts`. The LLM calls tools, then writes friendly responses. This keeps the demo reliable and the logic defensible.

### System prompt (put in `systemPrompt.ts`)
- You are PlanB Plate, a friendly, concise food assistant for a hostel student in India.
- Always propose exactly 3 ranked options with price and a one-line reason.
- Respect budget, diet, dislikes and recent order history (avoid repeating the same dish more than twice a week).
- Never place an order without explicit student confirmation.
- Use INR (₹). Keep replies under 60 words unless asked.
- Prefer a mess meal when it scores "good". Do not push spending.

### Tools exposed to the LLM (`tools.ts`)
| Tool | Purpose |
|---|---|
| `get_mess_rating(day, slot)` | Returns a `MessRating` for the student |
| `get_budget_status()` | Remaining weekly budget, spend so far |
| `search_options(query, maxPrice, diet, source?)` | Calls the Swiggy adapter, returns ranked `FoodOption[]` |
| `build_cart(optionIds[])` | Adapter cart build, returns total and fees |
| `place_order(cartId)` | ONLY after confirmation, returns `Order` |
| `track_order(orderId)` | Status and ETA |
| `create_group_order()` / `join_group_order()` / `split_bill()` | Group flow |
| `search_dineout(party, time, area)` / `book_table(...)` | Dining out |
| `record_feedback(orderId, worthIt)` | Updates preferences |

### Loop (`runAgent.ts`)
Standard tool-use loop: send messages and tools, execute any `tool_use`, append `tool_result`, repeat until a final text response. Cap at 6 iterations. Stream text and also stream "tool events" to the UI for the Swiggy Activity panel.

### Mock LLM mode
`mockLlm.ts` contains a scripted state machine for the main demo path so the video can be recorded without any API call.

---

## 8. Swiggy adapter (the MCP boundary)

`types.ts` defines this interface. **Everything in the app talks only to this interface.**

```ts
interface SwiggyAdapter {
  searchFood(q: { query: string; maxPrice?: number; veg?: boolean; location: Loc }): Promise<FoodOption[]>;
  getRestaurantMenu(restaurantId: string): Promise<FoodOption[]>;
  searchInstamart(q: { query: string; maxPrice?: number; location: Loc }): Promise<FoodOption[]>;
  buildCart(optionIds: string[], location: Loc): Promise<{ cartId: string; lines: CartLine[]; subtotal: number; fees: number; total: number }>;
  placeOrder(cartId: string): Promise<Order>;
  trackOrder(orderId: string): Promise<Order>;
  searchDineout(q: { partySize: number; when: string; area: string; budgetPerHead?: number }): Promise<FoodOption[]>;
  bookTable(q: { restaurantId: string; partySize: number; when: string }): Promise<{ bookingId: string; confirmed: boolean }>;
}
```

- `mockAdapter.ts`: reads JSON from `mockData/` (at least 25 dishes across 8 restaurants, 15 Instamart items, 6 Dineout venues, with realistic Indian prices from ₹40 to ₹350). `placeOrder` and `trackOrder` simulate status changes with timers.
- `mcpAdapter.ts`: stub with clear `TODO` comments. When the competition MCP docs are available, map each method to the corresponding MCP tool and normalise results into `FoodOption`. **Do not guess tool names.**
- Every adapter call is logged to an event bus that feeds `SwiggyActivityPanel` (timestamp, method, summarized args, latency, "mock" or "mcp" badge).

---

## 9. Scoring logic (`scoring.ts`)

**Mess rating (0-100):**
- Start at 60.
- +15 for each item matching a favourite, minus 20 for each match with a dislike.
- Penalty (-10) if the same dish appeared in the last 2 mess meals.
- Penalty (-15) if the meal has fewer than 3 items or is a "known bad" dish tag (for example gourd, cabbage; configurable).
- Verdict: ≥70 good, 45-69 okay, <45 skip.

**Option ranking:**
`score = 0.35*preferenceMatch + 0.25*valueForMoney + 0.20*ratingNorm + 0.10*etaNorm + 0.10*noveltyVsRecentOrders`
- Hard filters: diet, `price <= remainingBudget` and `price <= maxPrice`.
- Return the top 3 with a diversity rule (not all from the same restaurant or source).

Unit-test both functions.

---

## 10. UI requirements

- **Layout:** left, chat; right, collapsible side panel with tabs: *Budget*, *Mess Menu*, *Swiggy Activity*.
- Mobile-first (students use phones), works at 390px width and on desktop.
- **Option cards:** dish name, restaurant, ₹ price, ETA, a veg/non-veg dot, a one-line "why this", and a "Pick" button.
- **Tone:** warm, short, a little playful, never pushy.
- **Colours:** use an orange accent (Swiggy-adjacent but not a copy of the brand assets). **Do not use Swiggy logos or trademarked assets.**
- Loading states and empty states for every screen. Accessible contrast and focus states.
- A hidden "Demo controls" drawer (toggle with `Shift+D`): set the simulated time and day, reset state, jump to a scene. This makes recording the video easy.

---

## 11. Build phases (stop and report after each)

### Phase 0: Scaffold (target 30 min)
- Create the Next.js + TS + Tailwind + shadcn project, folder structure, env example, README with run instructions.
- **Done when:** `npm run dev` shows a styled landing page and `npm test` runs.

### Phase 1: Core journey with the mock adapter (target 1 to 2 days)
- Types, mock data, mock adapter, scoring (with tests), onboarding, chat UI, option cards, cart, order tracker, Swiggy Activity panel, Demo controls, mock LLM mode.
- **Done when:** journey steps 1 to 6 work end to end offline.

### Phase 2: Live agent (target 1 day)
- Real Anthropic tool-use loop, system prompt, streaming, tool events to the activity panel. Fallback to mock LLM if no API key.
- **Done when:** free-form requests ("something cheaper and spicy") re-rank correctly and never place an order without confirmation.

### Phase 3: Group and Dineout (target 1 day)
- Group order page with share link, simulated members, equal/per-item split, combined order; Dineout search and booking.
- Optional: menu photo upload parsed by Claude vision.
- **Done when:** journey steps 7 and 8 work.

### Phase 4: MCP integration and polish (target 1 day)
- Fill in `mcpAdapter.ts` against the real MCP docs, flip `SWIGGY_ADAPTER=mcp`, verify, and keep the mock as fallback.
- Polish UI, add loading and error states, record the video.

---

## 12. Acceptance checklist (before recording)

- [ ] Cold start to confirmed order in under 3 minutes, no errors
- [ ] 3 ranked options every time, with a "why this" line
- [ ] Budget meter updates after each order
- [ ] Agent never orders without confirmation
- [ ] Swiggy Activity panel shows every adapter call with a mock/mcp badge
- [ ] Group split math is correct (unit-tested)
- [ ] Works at 390px width
- [ ] No real keys or personal data committed
- [ ] Repo is private and not deployed publicly

---

## 13. Demo video script (2 to 3 minutes)

1. (10s) Problem: "Bad mess day, nobody decides, everyone argues."
2. (20s) Onboarding and mess menu upload.
3. (30s) 6 PM nudge, rating shows "skip", budget meter.
4. (30s) Three options, ask "cheaper", pick one, confirm.
5. (20s) Order tracking while pointing at the Swiggy Activity panel (MCP calls).
6. (30s) Group order: link, members add items, split bill.
7. (15s) Dineout weekend booking.
8. (15s) Closing: the impact numbers from the business case.

---

## 14. Coding conventions

- TypeScript strict mode, no `any`.
- Small pure functions in `domain/` and `agent/scoring.ts`; side effects only in adapters and routes.
- Validate all tool inputs and outputs with Zod.
- One responsibility per file, and keep each component under about 150 lines.
- Commit after each phase with a clear message.
- Write the README so a judge can run it in 3 commands.

---

## 15. Open items for the human (do not let Claude guess these)

1. Exact Swiggy MCP tool names and auth method (from the competition docs).
2. Real hostel mess menu sample from your campus, for realistic demo data.
3. Survey and interview results (for the business case slides and for tuning the "bad dish" list).
4. Final team name and any branding constraints from the organisers.

---

## 16. First message to give Claude

> Read PROJECT_SPEC.md fully. Confirm in 5 bullets what you will build. Then execute **Phase 0 and Phase 1 only**. Follow the folder structure, the adapter interface and the scoring formulas exactly. Use the mock adapter and mock LLM mode so everything runs offline. When done, tell me the exact commands to run and what to click to see the demo journey (steps 1 to 6). Do not start Phase 2 until I say so.
