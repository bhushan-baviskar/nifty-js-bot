# Nifty JS Bot

An all-JavaScript/TypeScript research and execution skeleton for a Nifty 50 direction bot using Zerodha Kite Connect.

## What it does

- Downloads Nifty 50 daily data from Yahoo Finance.
- Builds momentum, trend, volatility, and ATR features.
- Trains a logistic regression classifier to estimate the probability of an up day.
- Backtests a long-only strategy with ATR stops, 1:2 targets, a time stop, and realistic costs.
- Provides an optional live/paper execution path through Zerodha Kite Connect.

## Requirements

- Node.js 18 or newer
- Git
- A Zerodha account and Kite Connect API subscription for live orders
- A static IP whitelisted with Zerodha for API trading

## Local setup

```bash
git clone https://github.com/YOUR_USERNAME/nifty-js-bot.git
cd nifty-js-bot
npm install
cp .env.example .env
npm run download
npm run backtest
npm run dev
```

## Environment variables

Edit `.env`:

```env
KITE_API_KEY=...
KITE_API_SECRET=...
KITE_REQUEST_TOKEN=...
KITE_ACCESS_TOKEN=...
SYMBOL=NIFTYBEES
CAPITAL=10000
RISK_PER_TRADE=0.02
PROBABILITY_THRESHOLD=0.60
PAPER_TRADING=true
ENABLE_LIVE_TRADING=false
```

Keep `PAPER_TRADING=true` and `ENABLE_LIVE_TRADING=false` until you have paper traded for several months.

## Backtest

```bash
npm run backtest
```

The script trains on the first 70% of history and tests on the last 30%. For a more robust study, replace the split with walk-forward folds and re-run the test across multiple market regimes.

## Live trading

1. Create a Kite Connect app and note the API key and secret.
2. Log in through the Kite Connect login URL and capture the request token.
3. Exchange the request token for an access token.
4. Set the access token in `.env`.
5. Set `PAPER_TRADING=false` and `ENABLE_LIVE_TRADING=true`.
6. Run `npm run dev`.

The access token expires daily, so production deployments need a daily login flow.

## GitHub

```bash
git init
git add .
git commit -m "Initial Nifty JS bot"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nifty-js-bot.git
git push -u origin main
```

Never commit `.env`. It is already in `.gitignore`.

## Compliance

SEBI's retail algo framework requires a static IP, a client-specific API key, two-factor authentication, and order rates below the prescribed limit. Confirm current requirements with Zerodha before enabling live orders.

## Disclaimer

This is educational software, not investment advice. Markets can and do lose money. Test extensively before risking capital.
