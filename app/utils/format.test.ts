import { describe, expect, it } from "vitest";

import { formatBtc, formatUsd } from "./format";

describe("formatUsd", () => {
  it("formats large prices with 2 decimals", () => {
    expect(formatUsd(59938.12)).toBe("$59,938.12");
  });

  it("uses more precision for sub-dollar prices", () => {
    expect(formatUsd(0.1234567)).toBe("$0.123457");
  });
});

describe("formatBtc", () => {
  it("renders 1 BTC cleanly", () => {
    expect(formatBtc(1)).toBe("1 BTC");
  });

  it("uses 8 decimals for small fractions", () => {
    expect(formatBtc(0.04)).toBe("0.04000000 BTC");
  });
});
