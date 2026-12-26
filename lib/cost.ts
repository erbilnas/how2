export interface CostInput {
  monthlyUsd: number;
  usdTry: number;
  infusePro: boolean;
  infuseMonthlyTry: number;
}

export interface CostResult {
  monthlyUsd: number;
  monthlyTry: number;
  yearlyUsd: number;
  yearlyTry: number;
}

export function roundMoney(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function estimateCost(input: CostInput): CostResult {
  const usdTry = input.usdTry > 0 ? input.usdTry : 0;
  const infuseTry = input.infusePro ? input.infuseMonthlyTry : 0;
  const infuseUsd = usdTry > 0 ? infuseTry / usdTry : 0;
  const monthlyUsd = roundMoney(input.monthlyUsd + infuseUsd);
  const monthlyTry = roundMoney(input.monthlyUsd * usdTry + infuseTry);
  return {
    monthlyUsd,
    monthlyTry,
    yearlyUsd: roundMoney(monthlyUsd * 12),
    yearlyTry: roundMoney(monthlyTry * 12),
  };
}

export function annualSavingsTry(stackYearlyTry: number, streamingMonthlyTry: number): number {
  return roundMoney(streamingMonthlyTry * 12 - stackYearlyTry);
}

export function formatTry(value: number): string {
  return `${value.toLocaleString("tr-TR", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} TL`;
}

export function formatUsd(value: number): string {
  return `${value.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} dolar`;
}
