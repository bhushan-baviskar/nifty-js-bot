import { loadCsv } from './data.js';
import { buildFeatures, toVector } from './features.js';
import { LogisticRegression } from './model.js';
import { config } from './config.js';
import { Broker } from './broker.js';
import { positionSize } from './risk.js';

async function main() {
  const bars = loadCsv();
  const rows = buildFeatures(bars).filter(r => r.label !== null);
  const latest = rows[rows.length - 2];

  const model = new LogisticRegression();
  model.fit(rows.map(toVector), rows.map(r => r.label as number));

  const probability = model.predictProbability(toVector(latest));
  const signal = probability >= config.probabilityThreshold && latest.close > latest.sma50;

  console.log(`Date: ${latest.date}`);
  console.log(`Close: ${latest.close.toFixed(2)}`);
  console.log(`Probability up: ${(probability * 100).toFixed(1)}%`);
  console.log(`Signal: ${signal ? 'LONG' : 'NO TRADE'}`);

  if (!signal) return;

  const entry = latest.close;
  const stop = entry - 1.5 * latest.atr14;
  const qty = positionSize(config.capital, entry, stop);

  console.log(`Suggested qty: ${qty}, entry ~${entry.toFixed(2)}, stop ${stop.toFixed(2)}`);

  if (config.paperTrading || !config.enableLiveTrading) {
    console.log('Paper mode: no order placed.');
    return;
  }

  const broker = new Broker();
  const orderId = await broker.buy(config.symbol, qty);
  console.log(`Live BUY placed. Order id: ${orderId}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
