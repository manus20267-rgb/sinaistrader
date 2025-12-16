import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Trading signals table - stores all signals sent to Telegram
 */
export const signals = mysqlTable("signals", {
  id: int("id").autoincrement().primaryKey(),
  pair: varchar("pair", { length: 20 }).notNull(), // e.g., BTCUSDT, EURUSD
  direction: mysqlEnum("direction", ["CALL", "PUT"]).notNull(),
  timeframe: varchar("timeframe", { length: 10 }).notNull(), // M1, M5, M15
  entryPrice: decimal("entryPrice", { precision: 20, scale: 8 }).notNull(),
  expirationMinutes: int("expirationMinutes").notNull().default(5),
  result: mysqlEnum("result", ["PENDING", "WIN", "LOSS", "DRAW"]).default("PENDING").notNull(),
  closePrice: decimal("closePrice", { precision: 20, scale: 8 }),
  martingaleLevel: int("martingaleLevel").default(0).notNull(),
  rsiValue: decimal("rsiValue", { precision: 10, scale: 4 }),
  macdValue: decimal("macdValue", { precision: 20, scale: 8 }),
  macdSignal: decimal("macdSignal", { precision: 20, scale: 8 }),
  telegramMessageId: varchar("telegramMessageId", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  resultCheckedAt: timestamp("resultCheckedAt"),
});

export type Signal = typeof signals.$inferSelect;
export type InsertSignal = typeof signals.$inferInsert;

/**
 * System settings table - stores all configurable settings
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 64 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = typeof settings.$inferInsert;

/**
 * Custom messages table - stores messages sent via admin panel
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["TEXT", "BANNER", "LINK", "SIGNAL_RESULT"]).notNull(),
  content: text("content").notNull(),
  imageUrl: text("imageUrl"),
  linkUrl: text("linkUrl"),
  telegramMessageId: varchar("telegramMessageId", { length: 64 }),
  sentBy: int("sentBy").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Daily statistics table - aggregated stats per day
 */
export const dailyStats = mysqlTable("daily_stats", {
  id: int("id").autoincrement().primaryKey(),
  date: varchar("date", { length: 10 }).notNull().unique(), // YYYY-MM-DD
  totalSignals: int("totalSignals").default(0).notNull(),
  wins: int("wins").default(0).notNull(),
  losses: int("losses").default(0).notNull(),
  draws: int("draws").default(0).notNull(),
  winRate: decimal("winRate", { precision: 5, scale: 2 }).default("0"),
  martingaleWins: int("martingaleWins").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DailyStat = typeof dailyStats.$inferSelect;
export type InsertDailyStat = typeof dailyStats.$inferInsert;

/**
 * Trading pairs configuration
 */
export const tradingPairs = mysqlTable("trading_pairs", {
  id: int("id").autoincrement().primaryKey(),
  symbol: varchar("symbol", { length: 20 }).notNull().unique(), // e.g., BTCUSDT
  displayName: varchar("displayName", { length: 50 }).notNull(), // e.g., BTC/USDT
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TradingPair = typeof tradingPairs.$inferSelect;
export type InsertTradingPair = typeof tradingPairs.$inferInsert;
