import type { AgentContext, Intent } from "./intent";
import { interpretLive } from "./liveLlm";
import { interpretMock } from "./mockLlm";

/** Orders are only placed on explicit words, whatever the model says. */
export function applyGuards(intent: Intent, message: string): Intent {
  if (intent.type === "confirm" && interpretMock(message).type !== "confirm") {
    return {
      type: "chat",
      reply: 'To place the order, tap "Confirm order" on the cart or type "confirm".',
    };
  }
  return intent;
}

export async function getIntent(message: string, context?: AgentContext): Promise<Intent> {
  if (process.env.LLM_MODE === "live") {
    try {
      const intent = applyGuards(await interpretLive(message, context), message);
      console.log("[agent] live");
      return intent;
    } catch (err) {
      console.warn("[agent] live mode failed, using mock:", err instanceof Error ? err.message : err);
    }
  }
  return interpretMock(message);
}