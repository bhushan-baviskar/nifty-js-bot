import fs from 'node:fs';
import path from 'node:path';
import type { Bar } from './types.js';

export function loadCsv(file = 'data/nifty.csv'): Bar[] {
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing ${file}. Run: npm run download`);
  }

  const lines = fs.readFileSync(full, 'utf8').trim().split(/\r?\n/);
  const header = lines[0].split(',').map(s => s.trim().toLowerCase());
  const idx = (name: string) => header.indexOf(name);

  return lines.slice(1).map(line => {
    const cells = line.split(',');
    return {
      date: cells[idx('date')],
      open: Number(cells[idx('open')]),
      high: Number(cells[idx('high')]),
      low: Number(cells[idx('low')]),
      close: Number(cells[idx('close')]),
      volume: Number(cells[idx('volume')] ?? 0),
    };
  }).filter(b => Number.isFinite(b.close));
}
