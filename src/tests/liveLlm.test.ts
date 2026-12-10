import { describe, expect, it } from "vitest";
import { applyGuards } from "@/agent/agent";
import { decisionToIntent } from "@/agent/liveLlm";

describe("decisionToIntent", () => {
  it("keeps only known keywords in the query", () => {
    expect(
      decisionToIntent({ action: "find", query: "Spicy biryani tacos", max_price: 150, reply: "Looking!" }),
    ).toEqual({ type: "find", query: "spicy biryani", maxPrice: 150, reply: "Looking!" });
  });

  it("converts option numbers to 0-based indexes", () => {
    expect(decisionToIntent({ action: "pick", option_number: 2 })).toEqual({ type: "pick", index: 1 });
  });

  it("asks which option when a pick has no number", () => {
    expect(decisionToIntent({ action: "pick" }).type).toBe("chat");
  });
});

describe("applyGuards", () => {
  it("blocks a confirm that the student did not clearly ask for", () => {
    expect(applyGuards({ type: "confirm" }, "yes").type).toBe("chat");
    expect(applyGuards({ type: "confirm" }, "sure, sounds good").type).toBe("chat");
  });

  it("allows an explicit confirm", () => {
    expect(applyGuards({ type: "confirm" }, "confirm").type).toBe("confirm");
    expect(applyGuards({ type: "confirm" }, "please place my order").type).toBe("confirm");
  });

  it("leaves other intents alone", () => {
    expect(applyGuards({ type: "pick", index: 0 }, "pick 1")).toEqual({ type: "pick", index: 0 });
  });
});