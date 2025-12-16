import axios from "axios";

const BINANCE_API_URL = "https://api.binance.com/api/v3";

export interface Candlestick {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
}

export interface TickerPrice {
  symbol: string;
  price: string;
}

/**
 * Get candlestick data from Binance API
 * @param symbol Trading pair symbol (e.g., BTCUSDT)
 * @param interval Timeframe (1m, 5m, 15m, etc.)
 * @param limit Number of candles to fetch
 */
export async function getCandlesticks(
  symbol: string,
  interval: string = "5m",
  limit: number = 100
): Promise<Candlestick[]> {
  try {
    const response = await axios.get(`${BINANCE_API_URL}/klines`, {
      params: {
        symbol: symbol.toUpperCase(),
        interval,
        limit,
      },
    });

    return response.data.map((candle: any[]) => ({
      openTime: candle[0],
      open: parseFloat(candle[1]),
      high: parseFloat(candle[2]),
      low: parseFloat(candle[3]),
      close: parseFloat(candle[4]),
      volume: parseFloat(candle[5]),
      closeTime: candle[6],
    }));
  } catch (error) {
    console.error("[Binance] Error fetching candlesticks:", error);
    throw error;
  }
}

/**
 * Get current price for a symbol
 */
export async function getCurrentPrice(symbol: string): Promise<number> {
  try {
    const response = await axios.get<TickerPrice>(`${BINANCE_API_URL}/ticker/price`, {
      params: { symbol: symbol.toUpperCase() },
    });
    return parseFloat(response.data.price);
  } catch (error) {
    console.error("[Binance] Error fetching price:", error);
    throw error;
  }
}

/**
 * Get all available trading pairs
 */
export async function getExchangeInfo(): Promise<string[]> {
  try {
    const response = await axios.get(`${BINANCE_API_URL}/exchangeInfo`);
    return response.data.symbols
      .filter((s: any) => s.status === "TRADING" && s.quoteAsset === "USDT")
      .map((s: any) => s.symbol)
      .slice(0, 50); // Limit to top 50 pairs
  } catch (error) {
    console.error("[Binance] Error fetching exchange info:", error);
    throw error;
  }
}

/**
 * Convert timeframe string to Binance interval
 */
export function timeframeToBinanceInterval(timeframe: string): string {
  const map: Record<string, string> = {
    M1: "1m",
    M5: "5m",
    M15: "15m",
    M30: "30m",
    H1: "1h",
    H4: "4h",
    D1: "1d",
  };
  return map[timeframe] || "5m";
}

/**
 * Get expiration minutes from timeframe
 */
export function getExpirationMinutes(timeframe: string): number {
  const map: Record<string, number> = {
    M1: 1,
    M5: 5,
    M15: 15,
    M30: 30,
    H1: 60,
    H4: 240,
    D1: 1440,
  };
  return map[timeframe] || 5;
}
