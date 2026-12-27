import type { Bar, FeatureRow } from './types.js';

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function std(values: number[]): number {
  const m = mean(values);
  return Math.sqrt(values.reduce((s, v) => s + (v - m) ** 2, 0) / values.length);
}

export function buildFeatures(bars: Bar[]): FeatureRow[] {
  const out: FeatureRow[] = [];

  for (let i = 50; i < bars.length; i++) {
    const window = bars.slice(i - 49, i + 1);
    const closes = window.map(b => b.close);
    const sma50 = mean(closes);
    const returns = closes.slice(1).map((c, j) => c / closes[j] - 1);
    const vol20 = std(returns.slice(-20));

    const atrWindow = bars.slice(i - 13, i + 1);
    const atr14 = mean(atrWindow.map(b => b.high - b.low));

    const next = bars[i + 1];
    out.push({
      ...bars[i],
      ret1: bars[i].close / bars[i - 1].close - 1,
      ret5: bars[i].close / bars[i - 5].close - 1,
      sma50,
      atr14,
      vol20,
      label: next ? Number(next.close > bars[i].close) : null,
    });
  }

  return out;
}

export function toVector(row: FeatureRow): number[] {
  return [
    row.ret1 * 100,
    row.ret5 * 100,
    row.close / row.sma50 - 1,
    row.atr14 / row.close,
    row.vol20,
  ];
}
