import { eq, and, desc, gte, lte } from "drizzle-orm";
import { getDb } from "../db";
import { signals, dailyStats } from "../../drizzle/schema";
import { sendSignalToChannel, sendResultToChannel } from "./telegram";
import { checkSignalResult } from "./indicators";
import { getCurrentPrice } from "./binance";
import type { Signal, InsertSignal } from "../../drizzle/schema";

/**
 * Create and send a new trading signal
 */
export async function createAndSendSignal(
  pair: string,
  direction: "CALL" | "PUT",
  entryPrice: number,
  timeframe: string,
  expirationMinutes: number,
  rsiValue: number | null,
  macdValue: number | null,
  macdSignal: number | null,
  martingaleLevel: number = 0,
  strength: string = "MODERATE"
): Promise<Signal | null> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const expiresAt = new Date(Date.now() + expirationMinutes * 60 * 1000);

    // Send to Telegram
    const messageId = await sendSignalToChannel(
      pair,
      direction,
      entryPrice,
      rsiValue,
      macdValue,
      timeframe,
      strength
    );

    // Save to database
    const result = await db.insert(signals).values({
      pair,
      direction,
      entryPrice: entryPrice.toString(),
      timeframe,
      expirationMinutes,
      rsiValue: rsiValue?.toString(),
      macdValue: macdValue?.toString(),
      macdSignal: macdSignal?.toString(),
      telegramMessageId: messageId,
      martingaleLevel,
      expiresAt,
    });

    // Fetch the created signal
    const createdSignals = await db
      .select()
      .from(signals)
      .where(messageId ? eq(signals.telegramMessageId, messageId) : undefined)
      .limit(1);

    return createdSignals[0] || null;
  } catch (error) {
    console.error("[Signals] Error creating signal:", error);
    throw error;
  }
}

/**
 * Check and update signal results
 */
export async function checkAndUpdateSignalResults(): Promise<number> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Get all pending signals that have expired
    const pendingSignals = await db
      .select()
      .from(signals)
      .where(
        and(
          eq(signals.result, "PENDING"),
          lte(signals.expiresAt, new Date())
        )
      );

    let updatedCount = 0;

    for (const signal of pendingSignals) {
      try {
        // Get current price
        const closePrice = await getCurrentPrice(signal.pair);

        // Determine result
        const result = checkSignalResult(
          signal.direction,
          parseFloat(signal.entryPrice),
          closePrice
        );

        // Update signal in database
        await db
          .update(signals)
          .set({
            result,
            closePrice: closePrice.toString(),
            resultCheckedAt: new Date(),
          })
          .where(eq(signals.id, signal.id));

        // Send result to Telegram
        await sendResultToChannel(
          signal.pair,
          signal.direction,
          result,
          parseFloat(signal.entryPrice),
          closePrice,
          signal.martingaleLevel
        );

        // Update daily stats
        await updateDailyStats(result);

        updatedCount++;
      } catch (error) {
        console.error(`[Signals] Error checking signal ${signal.id}:`, error);
      }
    }

    return updatedCount;
  } catch (error) {
    console.error("[Signals] Error checking results:", error);
    throw error;
  }
}

/**
 * Update daily statistics
 */
export async function updateDailyStats(result: "WIN" | "LOSS" | "DRAW"): Promise<void> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const today = new Date().toISOString().split("T")[0];

    // Check if today's stats exist
    const existingStats = await db
      .select()
      .from(dailyStats)
      .where(eq(dailyStats.date, today))
      .limit(1);

    if (existingStats.length > 0) {
      // Update existing stats
      const stat = existingStats[0];
      const newTotal = stat.totalSignals + 1;
      const wins = stat.wins + (result === "WIN" ? 1 : 0);
      const losses = stat.losses + (result === "LOSS" ? 1 : 0);
      const draws = stat.draws + (result === "DRAW" ? 1 : 0);
      const winRate = ((wins / newTotal) * 100).toFixed(2);

      await db
        .update(dailyStats)
        .set({
          totalSignals: newTotal,
          wins,
          losses,
          draws,
          winRate: winRate as any,
        })
        .where(eq(dailyStats.date, today));
    } else {
      // Create new stats
      const wins = result === "WIN" ? 1 : 0;
      const losses = result === "LOSS" ? 1 : 0;
      const draws = result === "DRAW" ? 1 : 0;
      const winRate = wins > 0 ? "100.00" : "0.00";

      await db.insert(dailyStats).values({
        date: today,
        totalSignals: 1,
        wins,
        losses,
        draws,
        winRate: winRate as any,
      });
    }
  } catch (error) {
    console.error("[Signals] Error updating daily stats:", error);
  }
}

/**
 * Get signal history
 */
export async function getSignalHistory(
  limit: number = 50,
  offset: number = 0
): Promise<Signal[]> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    return await db
      .select()
      .from(signals)
      .orderBy(desc(signals.createdAt))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error("[Signals] Error fetching history:", error);
    throw error;
  }
}

/**
 * Get signal statistics
 */
export async function getSignalStats(days: number = 7) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().split("T")[0];

    const stats = await db
      .select()
      .from(dailyStats)
      .where(gte(dailyStats.date, startDateStr))
      .orderBy(desc(dailyStats.date));

    return stats;
  } catch (error) {
    console.error("[Signals] Error fetching stats:", error);
    throw error;
  }
}
