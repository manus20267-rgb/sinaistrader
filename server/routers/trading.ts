import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { settings, tradingPairs } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import {
  getSignalHistory,
  getSignalStats,
  checkAndUpdateSignalResults,
} from "../services/signals";
import { getMartingaleStats } from "../services/martingale";
import { getCandlesticks, timeframeToBinanceInterval } from "../services/binance";
import { analyzeSignal } from "../services/indicators";

export const tradingRouter = router({
  // Get trading configuration
  getConfig: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return null;

    const settingsRows = await db.select().from(settings);
    const config: Record<string, string> = {};

    for (const setting of settingsRows) {
      config[setting.key] = setting.value;
    }

    return {
      signalsEnabled: config.signalsEnabled === "true",
      timeframe: config.timeframe || "M5",
      martingaleEnabled: config.martingaleEnabled === "true",
      martingaleMaxLevels: parseInt(config.martingaleMaxLevels || "3"),
      martingaleMultiplier: parseFloat(config.martingaleMultiplier || "2"),
      selectedPairs: config.selectedPairs ? config.selectedPairs.split(",") : [],
    };
  }),

  // Update trading configuration
  updateConfig: protectedProcedure
    .input(
      z.object({
        signalsEnabled: z.boolean().optional(),
        timeframe: z.enum(["M1", "M5", "M15", "M30", "H1"]).optional(),
        martingaleEnabled: z.boolean().optional(),
        martingaleMaxLevels: z.number().min(1).max(10).optional(),
        martingaleMultiplier: z.number().min(1.5).max(5).optional(),
        selectedPairs: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Only admins can update configuration");
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updates: Record<string, string> = {};

      if (input.signalsEnabled !== undefined) {
        updates.signalsEnabled = input.signalsEnabled.toString();
      }
      if (input.timeframe) {
        updates.timeframe = input.timeframe;
      }
      if (input.martingaleEnabled !== undefined) {
        updates.martingaleEnabled = input.martingaleEnabled.toString();
      }
      if (input.martingaleMaxLevels !== undefined) {
        updates.martingaleMaxLevels = input.martingaleMaxLevels.toString();
      }
      if (input.martingaleMultiplier !== undefined) {
        updates.martingaleMultiplier = input.martingaleMultiplier.toString();
      }
      if (input.selectedPairs) {
        updates.selectedPairs = input.selectedPairs.join(",");
      }

      for (const [key, value] of Object.entries(updates)) {
        const existing = await db
          .select()
          .from(settings)
          .where(eq(settings.key, key))
          .limit(1);

        if (existing.length > 0) {
          await db.update(settings).set({ value }).where(eq(settings.key, key));
        } else {
          await db.insert(settings).values({ key, value });
        }
      }

      return { success: true };
    }),

  // Get signal history
  getHistory: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      return await getSignalHistory(input.limit, input.offset);
    }),

  // Get statistics
  getStats: publicProcedure
    .input(z.object({ days: z.number().min(1).max(90).default(7) }))
    .query(async ({ input }) => {
      const stats = await getSignalStats(input.days);
      const martingaleStats = await getMartingaleStats();

      return {
        dailyStats: stats,
        martingaleStats,
      };
    }),

  // Check signal results
  checkResults: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.user?.role !== "admin") {
      throw new Error("Only admins can check results");
    }

    const updated = await checkAndUpdateSignalResults();
    return { updated };
  }),

  // Get available trading pairs
  getTradingPairs: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];

    return await db.select().from(tradingPairs).where(eq(tradingPairs.isActive, true));
  }),

  // Analyze a pair for signal
  analyzePair: publicProcedure
    .input(
      z.object({
        pair: z.string(),
        timeframe: z.enum(["M1", "M5", "M15", "M30", "H1"]),
      })
    )
    .query(async ({ input }) => {
      try {
        const interval = timeframeToBinanceInterval(input.timeframe);
        const candlesticks = await getCandlesticks(input.pair, interval, 100);

        if (candlesticks.length < 30) {
          return { error: "Dados insuficientes para análise" };
        }

        const analysis = analyzeSignal(candlesticks);

        return {
          pair: input.pair,
          timeframe: input.timeframe,
          analysis,
          lastPrice: candlesticks[candlesticks.length - 1].close,
        };
      } catch (error) {
        return {
          error: error instanceof Error ? error.message : "Erro ao analisar par",
        };
      }
    }),
});
