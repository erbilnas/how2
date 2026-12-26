import { describe, expect, test } from "bun:test";
import { annualSavingsTry, estimateCost } from "../lib/cost";

describe("cost calculator", () => {
  test("seedbox monthly cost uses TCMB default rate", () => {
    const result = estimateCost({
      monthlyUsd: 10.81,
      usdTry: 51.55,
      infusePro: false,
      infuseMonthlyTry: 25,
    });
    expect(result.monthlyTry).toBe(557.26);
    expect(result.yearlyTry).toBe(6687.12);
  });

  test("home path monthly cost uses Usenet only", () => {
    const result = estimateCost({
      monthlyUsd: 3.59,
      usdTry: 51.55,
      infusePro: false,
      infuseMonthlyTry: 25,
    });
    expect(result.monthlyTry).toBe(185.06);
  });

  test("Infuse Pro adds 25 TL without changing the USD base incorrectly", () => {
    const result = estimateCost({
      monthlyUsd: 10.81,
      usdTry: 51.55,
      infusePro: true,
      infuseMonthlyTry: 25,
    });
    expect(result.monthlyTry).toBe(582.26);
    expect(result.monthlyUsd).toBe(11.29);
  });

  test("custom USD/TRY rate scales the monthly TL total", () => {
    const result = estimateCost({
      monthlyUsd: 3.59,
      usdTry: 40,
      infusePro: true,
      infuseMonthlyTry: 25,
    });
    expect(result.monthlyTry).toBe(168.6);
  });

  test("annual savings compare the stack against streaming totals", () => {
    const stack = estimateCost({
      monthlyUsd: 10.81,
      usdTry: 51.55,
      infusePro: true,
      infuseMonthlyTry: 25,
    });
    expect(annualSavingsTry(stack.yearlyTry, 809.69)).toBe(2729.16);
  });
});
