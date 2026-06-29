import { describe, expect, it } from "vitest";

import { mapRates, moveSymbol, reconcileOrder } from "./rates";

describe("mapRates", () => {
  it("derives USD and BTC prices from the rates map", () => {
    // 1 USD buys 0.00002 BTC and 0.0005 ETH, i.e. BTC=$50,000, ETH=$2,000.
    const result = mapRates({ BTC: "0.00002", ETH: "0.0005" });

    const btc = result.find((r) => r.symbol === "BTC");
    const eth = result.find((r) => r.symbol === "ETH");

    expect(btc?.usd).toBeCloseTo(50_000);
    expect(btc?.btc).toBeCloseTo(1);
    expect(eth?.usd).toBeCloseTo(2_000);
    expect(eth?.btc).toBeCloseTo(0.04); // 2000 / 50000
  });

  it("skips coins without a usable rate", () => {
    const result = mapRates({ BTC: "0.00002", ETH: "not-a-number" });
    expect(result.some((r) => r.symbol === "ETH")).toBe(false);
  });

  it("throws when the BTC rate is missing", () => {
    expect(() => mapRates({ ETH: "0.0005" })).toThrow();
  });
});

describe("reconcileOrder", () => {
  it("keeps existing order and appends new symbols", () => {
    expect(reconcileOrder(["ETH", "BTC"], ["BTC", "ETH", "SOL"])).toEqual([
      "ETH",
      "BTC",
      "SOL",
    ]);
  });

  it("drops symbols that no longer exist", () => {
    expect(reconcileOrder(["ETH", "BTC", "OLD"], ["BTC", "ETH"])).toEqual([
      "ETH",
      "BTC",
    ]);
  });
});

describe("moveSymbol", () => {
  it("moves a symbol to the target position", () => {
    expect(moveSymbol(["A", "B", "C", "D"], "D", "B")).toEqual([
      "A",
      "D",
      "B",
      "C",
    ]);
  });

  it("returns the original order when source equals target", () => {
    const order = ["A", "B", "C"];
    expect(moveSymbol(order, "B", "B")).toBe(order);
  });

  it("returns the original order when a symbol is missing", () => {
    const order = ["A", "B", "C"];
    expect(moveSymbol(order, "X", "B")).toBe(order);
  });
});
