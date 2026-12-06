import { describe, expect, it } from "vitest";
import { interpretMock } from "@/agent/mockLlm";

describe("interpretMock", () => {
  it("finds cheap spicy food", () => {
    expect(interpretMock("Something cheaper and spicy")).toMatchObject({
      type: "find",
      query: "spicy",
      maxPrice: 100,
    });
  });

  it("reads an explicit price", () => {
    expect(interpretMock("biryani under 200")).toMatchObject({ type: "find", query: "biryani", maxPrice: 200 });
    expect(interpretMock("anything below ₹150")).toMatchObject({ type: "find", maxPrice: 150 });
  });

  it("picks by number or word", () => {
    expect(interpretMock("pick 2")).toEqual({ type: "pick", index: 1 });
    expect(interpretMock("I'll take the first one")).toEqual({ type: "pick", index: 0 });
    expect(interpretMock("choose the third one")).toEqual({ type: "pick", index: 2 });
  });

  it("confirms only on explicit words", () => {
    expect(interpretMock("confirm")).toEqual({ type: "confirm" });
    expect(interpretMock("place my order")).toEqual({ type: "confirm" });
    expect(interpretMock("yes").type).toBe("chat");
    expect(interpretMock("order biryani").type).toBe("find");
  });

  it("answers mess questions and skips to food when asked", () => {
    expect(interpretMock("how is the mess menu today?").type).toBe("mess");
    expect(interpretMock("skip the mess, I want something spicy").type).toBe("find");
  });

  it("falls back to a help message", () => {
    expect(interpretMock("hello").type).toBe("chat");
  });
});