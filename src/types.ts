export interface Bar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface FeatureRow extends Bar {
  ret1: number;
  ret5: number;
  sma50: number;
  atr14: number;
  vol20: number;
  label: number | null;
}

export interface Trade {
  entryDate: string;
  exitDate: string;
  entry: number;
  exit: number;
  qty: number;
  pnl: number;
  reason: string;
}
