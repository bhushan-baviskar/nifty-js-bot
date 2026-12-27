import 'dotenv/config';

function num(name: string, fallback: number): number {
  const value = process.env[name];
  return value === undefined ? fallback : Number(value);
}

export const config = {
  apiKey: process.env.KITE_API_KEY ?? '',
  apiSecret: process.env.KITE_API_SECRET ?? '',
  requestToken: process.env.KITE_REQUEST_TOKEN ?? '',
  accessToken: process.env.KITE_ACCESS_TOKEN ?? '',
  symbol: process.env.SYMBOL ?? 'NIFTYBEES',
  capital: num('CAPITAL', 10000),
  riskPerTrade: num('RISK_PER_TRADE', 0.02),
  probabilityThreshold: num('PROBABILITY_THRESHOLD', 0.60),
  paperTrading: (process.env.PAPER_TRADING ?? 'true') === 'true',
  enableLiveTrading: (process.env.ENABLE_LIVE_TRADING ?? 'false') === 'true',
};
