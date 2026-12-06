import type { Intent } from "./intent";
import { interpretMock } from "./mockLlm";

export async function getIntent(message: string): Promise<Intent> {
  // Day 6: when LLM_MODE=live, ask Claude here and return the same Intent shape.
  return interpretMock(message);
}