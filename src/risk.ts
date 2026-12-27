import { config } from './config.js';

export function positionSize(capital: number, entry: number, stop: number): number {
  const riskAmount = capital * config.riskPerTrade;
  const perShareRisk = Math.max(entry - stop, 0.01);
  const byRisk = Math.floor(riskAmount / perShareRisk);
  const byCash = Math.floor(capital / entry);
  return Math.max(0, Math.min(byRisk, byCash));
}
