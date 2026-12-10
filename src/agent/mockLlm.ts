import type { Intent } from "./intent";

// Words that match the tags in the mock food data.
export const KEYWORDS= [
  "spicy", "biryani", "paneer", "dosa", "noodles", "pizza", "egg", "chicken", "rice",
  "snack", "wrap", "roll", "sandwich", "coffee", "idli", "curd", "healthy", "protein", "breakfast",
];

const ORDINALS: Record<string, number> = {
  "1": 0, one: 0, first: 0,
  "2": 1, two: 1, second: 1,
  "3": 2, three: 2, third: 2,
};

const FIND_WORDS =
  /\b(hungry|eat|food|order|options?|suggest|show|find|dinner|lunch|breakfast|snacks?|something|craving|want|need|alternative|instead)\b/;

function extractMaxPrice(text: string): number | undefined {
  const match =
    text.match(/(?:under|below|within|upto|up to|less than|max)\s*(?:rs\.?|₹)?\s*(\d{2,3})/) ??
    text.match(/(?:rs\.?|₹)\s*(\d{2,3})/) ??
    text.match(/(\d{2,3})\s*(?:rs|rupees)/);
  if (match) return Number(match[1]);
  if (/\b(cheaper|cheap|budget|affordable)\b/.test(text)) return 100;
  return undefined;
}

function describe(keywords: string[], maxPrice?: number): string {
  const parts: string[] = [];
  if (keywords.length > 0) parts.push(keywords.join(" or "));
  if (maxPrice !== undefined) parts.push(`under ₹${maxPrice}`);
  return parts.join(" ");
}

/** Rule-based stand-in for the LLM. Turns a message into a structured intent. */
export function interpretMock(message: string): Intent {
  const text = message.toLowerCase().trim();

  const pick =
    text.match(
      /\b(?:pick|take|choose|select|go with)\s+(?:option\s+|number\s+|the\s+)?(1|2|3|one|two|three|first|second|third)\b/,
    ) ?? text.match(/\b(first|second|third)\s+one\b/);
  if (pick) return { type: "pick", index: ORDINALS[pick[1]] };

  // Ordering needs an explicit word like "confirm". "yes" alone is not enough.
  if (/\b(confirm|place (?:the |my )?order)\b/.test(text)) return { type: "confirm" };

  const maxPrice = extractMaxPrice(text);
  const keywords = KEYWORDS.filter((k) => new RegExp(`\\b${k}s?\\b`).test(text));

  const asksAboutMess =
    /\b(mess|menu)\b/.test(text) && !/(skip|instead|alternative|else|order|find|show)/.test(text);
  if (asksAboutMess) return { type: "mess" };

  if (keywords.length > 0 || maxPrice !== undefined || FIND_WORDS.test(text)) {
    const what = describe(keywords, maxPrice);
    return {
      type: "find",
      query: keywords.join(" "),
      maxPrice,
      reply: `Sure, looking for ${what || "good options"} within your budget.`,
    };
  }

  return {
    type: "chat",
    reply: 'I can find food within your budget. Try "something cheap and spicy", "biryani under 200", or "how\'s the mess today?".',
  };
}