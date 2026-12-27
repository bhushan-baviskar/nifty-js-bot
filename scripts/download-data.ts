import fs from "node:fs";
import path from "node:path";

const SYMBOL = "%5ENSEI"; // ^NSEI, Nifty 50
const RANGE = "10y";
const INTERVAL = "1d";

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "application/json,text/plain,*/*",
  "Accept-Language": "en-US,en;q=0.9",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url: string, attempts = 5): Promise<any> {
  let lastError: unknown;

  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { headers: HEADERS });

      if (res.status === 429) {
        const retryAfter = Number(res.headers.get("retry-after")) || 0;
        const wait = retryAfter > 0 ? retryAfter * 1000 : 2000 * 2 ** i;
        console.warn(`429 rate limited. Waiting ${wait / 1000}s...`);
        await sleep(wait + Math.random() * 1000);
        continue;
      }

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
      }

      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch {
        throw new Error(`Non-JSON response: ${text.slice(0, 200)}`);
      }
    } catch (err) {
      lastError = err;
      const wait = 1500 * 2 ** i;
      console.warn(`Attempt ${i + 1} failed: ${(err as Error).message}`);
      await sleep(wait + Math.random() * 500);
    }
  }

  throw lastError;
}

async function download() {
  const hosts = ["query1.finance.yahoo.com", "query2.finance.yahoo.com"];
  let json: any = null;

  for (const host of hosts) {
    const url =
      `https://${host}/v8/finance/chart/${SYMBOL}` +
      `?range=${RANGE}&interval=${INTERVAL}&events=div%2Csplits`;

    try {
      json = await fetchJson(url);
      break;
    } catch (err) {
      console.warn(`${host} failed: ${(err as Error).message}`);
    }
  }

  if (!json)
    throw new Error("All Yahoo hosts failed. Try again later or use NSE data.");

  const result = json?.chart?.result?.[0];
  if (!result) throw new Error("Unexpected Yahoo response shape.");

  const timestamps: number[] = result.timestamp ?? [];
  const q = result.indicators.quote[0];

  const rows = timestamps
    .map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().slice(0, 10),
      open: q.open[i],
      high: q.high[i],
      low: q.low[i],
      close: q.close[i],
      volume: q.volume[i] ?? 0,
    }))
    .filter((r) => r.close != null && r.open != null);

  const header = "date,open,high,low,close,volume";
  const csv = [header, ...rows.map((r) => Object.values(r).join(","))].join(
    "\n",
  );

  const outDir = path.join(process.cwd(), "data");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "nifty.csv"), csv);

  console.log(`Saved ${rows.length} rows to data/nifty.csv`);
}

download().catch((err) => {
  console.error(err);
  process.exit(1);
});
