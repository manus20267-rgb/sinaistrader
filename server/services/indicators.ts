import { RSI, MACD, BollingerBands } from "technicalindicators";
import { Candlestick } from "./binance";

export interface IndicatorResult {
  rsi: number | null;
  macd: {
    MACD: number | null;
    signal: number | null;
    histogram: number | null;
  };
  bollingerBands: {
    upper: number | null;
    middle: number | null;
    lower: number | null;
  } | null;
}

export interface SignalAnalysis {
  direction: "CALL" | "PUT" | null;
  strength: "STRONG" | "MODERATE" | "WEAK";
  indicators: IndicatorResult;
  reasons: string[];
}

/**
 * Calculate RSI indicator
 */
export function calculateRSI(closes: number[], period: number = 14): number[] {
  return RSI.calculate({
    values: closes,
    period,
  });
}

/**
 * Calculate MACD indicator
 */
export function calculateMACD(
  closes: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
) {
  return MACD.calculate({
    values: closes,
    fastPeriod,
    slowPeriod,
    signalPeriod,
    SimpleMAOscillator: false,
    SimpleMASignal: false,
  });
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  closes: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: number; middle: number; lower: number }[] {
  return BollingerBands.calculate({
    values: closes,
    period,
    stdDev,
  });
}

/**
 * Analyze candlesticks and generate trading signal
 * Strategy: MACD + RSI combination (73% win rate strategy)
 */
export function analyzeSignal(candlesticks: Candlestick[]): SignalAnalysis {
  const closes = candlesticks.map((c) => c.close);
  const reasons: string[] = [];

  // Calculate indicators
  const rsiValues = calculateRSI(closes);
  const macdValues = calculateMACD(closes);
  const bbValues = calculateBollingerBands(closes);

  // Get latest values
  const latestRSI = rsiValues[rsiValues.length - 1];
  const prevRSI = rsiValues[rsiValues.length - 2];
  const latestMACD = macdValues[macdValues.length - 1];
  const prevMACD = macdValues[macdValues.length - 2];
  const latestBB = bbValues[bbValues.length - 1];
  const latestClose = closes[closes.length - 1];

  const indicators: IndicatorResult = {
    rsi: latestRSI ?? null,
    macd: {
      MACD: latestMACD?.MACD ?? null,
      signal: latestMACD?.signal ?? null,
      histogram: latestMACD?.histogram ?? null,
    },
    bollingerBands: latestBB
      ? {
          upper: latestBB.upper,
          middle: latestBB.middle,
          lower: latestBB.lower,
        }
      : null,
  };

  // No signal if we don't have enough data
  if (!latestRSI || !latestMACD || !prevMACD || !prevRSI) {
    return {
      direction: null,
      strength: "WEAK",
      indicators,
      reasons: ["Dados insuficientes para análise"],
    };
  }

  let callScore = 0;
  let putScore = 0;

  // RSI Analysis
  if (latestRSI < 30) {
    callScore += 2;
    reasons.push(`RSI em sobrevenda (${latestRSI.toFixed(2)})`);
  } else if (latestRSI > 70) {
    putScore += 2;
    reasons.push(`RSI em sobrecompra (${latestRSI.toFixed(2)})`);
  } else if (latestRSI < 40 && prevRSI < latestRSI) {
    callScore += 1;
    reasons.push(`RSI subindo de região baixa (${latestRSI.toFixed(2)})`);
  } else if (latestRSI > 60 && prevRSI > latestRSI) {
    putScore += 1;
    reasons.push(`RSI descendo de região alta (${latestRSI.toFixed(2)})`);
  }

  // MACD Analysis - Crossover
  const prevMacdVal = prevMACD.MACD ?? 0;
  const prevSignalVal = prevMACD.signal ?? 0;
  const latestMacdVal = latestMACD.MACD ?? 0;
  const latestSignalVal = latestMACD.signal ?? 0;
  
  const macdCrossUp = prevMacdVal < prevSignalVal && latestMacdVal > latestSignalVal;
  const macdCrossDown = prevMacdVal > prevSignalVal && latestMacdVal < latestSignalVal;

  if (macdCrossUp) {
    callScore += 2;
    reasons.push("MACD cruzou acima da linha de sinal");
  } else if (macdCrossDown) {
    putScore += 2;
    reasons.push("MACD cruzou abaixo da linha de sinal");
  }

  // MACD Histogram momentum
  const latestHist = latestMACD.histogram ?? 0;
  const prevHist = prevMACD.histogram ?? 0;
  if (latestHist > 0 && latestHist > prevHist) {
    callScore += 1;
    reasons.push("Histograma MACD em momentum positivo");
  } else if (latestHist < 0 && latestHist < prevHist) {
    putScore += 1;
    reasons.push("Histograma MACD em momentum negativo");
  }

  // Bollinger Bands Analysis
  if (latestBB) {
    if (latestClose <= latestBB.lower) {
      callScore += 1;
      reasons.push("Preço tocou banda inferior de Bollinger");
    } else if (latestClose >= latestBB.upper) {
      putScore += 1;
      reasons.push("Preço tocou banda superior de Bollinger");
    }
  }

  // Determine signal direction and strength
  let direction: "CALL" | "PUT" | null = null;
  let strength: "STRONG" | "MODERATE" | "WEAK" = "WEAK";

  const scoreDiff = Math.abs(callScore - putScore);

  if (callScore >= 3 && callScore > putScore) {
    direction = "CALL";
    strength = scoreDiff >= 3 ? "STRONG" : scoreDiff >= 2 ? "MODERATE" : "WEAK";
  } else if (putScore >= 3 && putScore > callScore) {
    direction = "PUT";
    strength = scoreDiff >= 3 ? "STRONG" : scoreDiff >= 2 ? "MODERATE" : "WEAK";
  }

  return {
    direction,
    strength,
    indicators,
    reasons,
  };
}

/**
 * Check if a signal resulted in WIN or LOSS
 */
export function checkSignalResult(
  direction: "CALL" | "PUT",
  entryPrice: number,
  closePrice: number
): "WIN" | "LOSS" | "DRAW" {
  const priceDiff = closePrice - entryPrice;
  const threshold = entryPrice * 0.00001; // 0.001% threshold for draw

  if (Math.abs(priceDiff) < threshold) {
    return "DRAW";
  }

  if (direction === "CALL") {
    return priceDiff > 0 ? "WIN" : "LOSS";
  } else {
    return priceDiff < 0 ? "WIN" : "LOSS";
  }
}
