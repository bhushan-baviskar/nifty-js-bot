import { KiteConnect } from 'kiteconnect';
import { config } from './config.js';

export class Broker {
  private kc: KiteConnect;

  constructor() {
    this.kc = new KiteConnect({ api_key: config.apiKey });
    if (config.accessToken) this.kc.setAccessToken(config.accessToken);
  }

  async login(): Promise<string> {
    const session = await this.kc.generateSession(config.requestToken, config.apiSecret);
    this.kc.setAccessToken(session.access_token as string);
    return session.access_token as string;
  }

  async ltp(symbol: string): Promise<number> {
    const data = await this.kc.getLTP([`NSE:${symbol}`]);
    return data[`NSE:${symbol}`].last_price;
  }

  async buy(symbol: string, qty: number, price?: number): Promise<string> {
    const order = await this.kc.placeOrder('regular', {
      exchange: 'NSE',
      tradingsymbol: symbol,
      transaction_type: 'BUY',
      quantity: qty,
      product: 'CNC',
      order_type: price ? 'LIMIT' : 'MARKET',
      ...(price ? { price } : {}),
    });
    return String(order.order_id);
  }

  async sell(symbol: string, qty: number, price?: number): Promise<string> {
    const order = await this.kc.placeOrder('regular', {
      exchange: 'NSE',
      tradingsymbol: symbol,
      transaction_type: 'SELL',
      quantity: qty,
      product: 'CNC',
      order_type: price ? 'LIMIT' : 'MARKET',
      ...(price ? { price } : {}),
    });
    return String(order.order_id);
  }
}
