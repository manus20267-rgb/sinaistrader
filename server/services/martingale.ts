import { eq, desc, and } from "drizzle-orm";
import { getDb } from "../db";
import { signals } from "../../drizzle/schema";

export interface MartingaleConfig {
  enabled: boolean;
  maxLevels: number;
  multiplier: number;
  resetOnWin: boolean;
}

/**
 * Get current martingale level based on recent losses
 */
export async function getCurrentMartingaleLevel(
  config: MartingaleConfig,
  lookbackHours: number = 24
): Promise<number> {
  if (!config.enabled) return 0;

  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const lookbackTime = new Date(Date.now() - lookbackHours * 60 * 60 * 1000);

    // Get recent signals ordered by creation date (newest first)
    const recentSignals = await db
      .select()
      .from(signals)
      .orderBy(desc(signals.createdAt))
      .limit(config.maxLevels + 1);

    // Count consecutive losses from the most recent signal
    let consecutiveLosses = 0;

    for (const signal of recentSignals) {
      if (signal.result === "LOSS") {
        consecutiveLosses++;
      } else if (signal.result === "WIN" && config.resetOnWin) {
        // Reset on win if configured
        break;
      } else if (signal.result === "DRAW") {
        // Draw doesn't reset but doesn't count as loss
        continue;
      }
    }

    // Cap at max levels
    return Math.min(consecutiveLosses, config.maxLevels);
  } catch (error) {
    console.error("[Martingale] Error getting level:", error);
    return 0;
  }
}

/**
 * Calculate martingale entry amount based on level and base amount
 */
export function calculateMartingaleAmount(
  baseAmount: number,
  level: number,
  multiplier: number = 2
): number {
  return baseAmount * Math.pow(multiplier, level);
}

/**
 * Get martingale statistics
 */
export async function getMartingaleStats() {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const allSignals = await db
      .select()
      .from(signals);

    let totalMartingaleSignals = 0;
    let martingaleWins = 0;
    let martingaleLosses = 0;
    let maxConsecutiveLosses = 0;
    let currentConsecutiveLosses = 0;

    for (const signal of allSignals) {
      if (signal.martingaleLevel > 0) {
        totalMartingaleSignals++;

        if (signal.result === "WIN") {
          martingaleWins++;
          currentConsecutiveLosses = 0;
        } else if (signal.result === "LOSS") {
          martingaleLosses++;
          currentConsecutiveLosses++;
          maxConsecutiveLosses = Math.max(maxConsecutiveLosses, currentConsecutiveLosses);
        }
      }
    }

    const martingaleWinRate =
      totalMartingaleSignals > 0
        ? ((martingaleWins / totalMartingaleSignals) * 100).toFixed(2)
        : "0.00";

    return {
      totalMartingaleSignals,
      martingaleWins,
      martingaleLosses,
      martingaleWinRate: parseFloat(martingaleWinRate),
      maxConsecutiveLosses,
    };
  } catch (error) {
    console.error("[Martingale] Error getting stats:", error);
    return {
      totalMartingaleSignals: 0,
      martingaleWins: 0,
      martingaleLosses: 0,
      martingaleWinRate: 0,
      maxConsecutiveLosses: 0,
    };
  }
}

/**
 * Check if martingale should be triggered
 */
export async function shouldTriggerMartingale(
  config: MartingaleConfig
): Promise<boolean> {
  if (!config.enabled) return false;

  const level = await getCurrentMartingaleLevel(config);
  return level > 0 && level < config.maxLevels;
}
