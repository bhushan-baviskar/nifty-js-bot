import { loadCsv } from './data.js';
import { buildFeatures, toVector } from './features.js';
import { LogisticRegression } from './model.js';
import { config } from './config.js';
import type { FeatureRow, Trade } from './types.js';

const COST = 0.001; // 0.1% per side, includes fees and slippage

function run() {
  const bars = loadCsv();
  const rows = buildFeatures(bars);

  const split = Math.floor(rows.length * 0.7);
  const train = rows.slice(0, split).filter(r => r.label !== null);
  const test = rows.slice(split);

  const model = new LogisticRegression();
  model.fit(train.map(toVector), train.map(r => r.label as number));

  let cash = config.capital;
  let qty = 0;
  let entry = 0;
  let stop = 0;
  let target = 0;
  let entryDate = '';
  let barsHeld = 0;
  const trades: Trade[] = [];
  const equity: number[] = [];

  for (let i = 1; i < test.length; i++) {
    const prev = test[i - 1];
    const bar = test[i];
    const prob = model.predictProbability(toVector(prev));
    const signal = prob >= config.probabilityThreshold && prev.close > prev.sma50;

    if (qty === 0 && signal) {
      entry = bar.open;
      stop = entry - 1.5 * prev.atr14;
      target = entry + 3.0 * prev.atr14;
      qty = Math.floor((cash * config.riskPerTrade) / Math.max(entry - stop, 0.01));
      qty = Math.min(qty, Math.floor(cash / (entry * (1 + COST))));
      if (qty > 0) {
        cash -= qty * entry * (1 + COST);
        entryDate = bar.date;
        barsHeld = 0;
      }
    } else if (qty > 0) {
      barsHeld++;
      let exitPrice: number | null = null;
      let reason = '';

      if (bar.low <= stop) { exitPrice = stop; reason = 'stop'; }
      else if (bar.high >= target) { exitPrice = target; reason = 'target'; }
      else if (barsHeld >= 10) { exitPrice = bar.close; reason = 'time'; }

      if (exitPrice !== null) {
        cash += qty * exitPrice * (1 - COST);
        trades.push({
          entryDate, exitDate: bar.date, entry, exit: exitPrice,
          qty, pnl: qty * (exitPrice - entry), reason,
        });
        qty = 0;
      }
    }

    equity.push(cash + qty * bar.close);
  }

  if (qty > 0) {
    const last = test[test.length - 1];
    cash += qty * last.close * (1 - COST);
    trades.push({
      entryDate, exitDate: last.date, entry, exit: last.close,
      qty, pnl: qty * (last.close - entry), reason: 'end',
    });
  }

  const finalEquity = cash;
  const totalReturn = finalEquity / config.capital - 1;
  const wins = trades.filter(t => t.pnl > 0);
  const losses = trades.filter(t => t.pnl <= 0);
  const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
  const maxDrawdown = calcMaxDrawdown(equity);

  console.log('--- Backtest results ---');
  console.log(`Trades: ${trades.length}`);
  console.log(`Final equity: Rs ${finalEquity.toFixed(2)}`);
  console.log(`Total return: ${(totalReturn * 100).toFixed(2)}%`);
  console.log(`Win rate: ${((wins.length / Math.max(trades.length, 1)) * 100).toFixed(1)}%`);
  console.log(`Profit factor: ${(grossWin / Math.max(grossLoss, 1)).toFixed(2)}`);
  console.log(`Max drawdown: ${(maxDrawdown * 100).toFixed(2)}%`);
  console.log(`Average trade: Rs ${(trades.reduce((s, t) => s + t.pnl, 0) / Math.max(trades.length, 1)).toFixed(2)}`);
}

function calcMaxDrawdown(equity: number[]): number {
  let peak = equity[0] ?? 0;
  let maxDd = 0;
  for (const value of equity) {
    peak = Math.max(peak, value);
    maxDd = Math.max(maxDd, (peak - value) / peak);
  }
  return maxDd;
}

run();
