import TelegramBot from "node-telegram-bot-api";
import { ENV } from "../_core/env";

let botInstance: TelegramBot | null = null;

/**
 * Get or initialize Telegram bot instance
 */
export function getTelegramBot(): TelegramBot {
  if (!botInstance) {
    if (!ENV.telegramBotToken) {
      throw new Error("TELEGRAM_BOT_TOKEN is not configured");
    }
    botInstance = new TelegramBot(ENV.telegramBotToken, { polling: false });
  }
  return botInstance;
}

/**
 * Format trading signal message for Telegram
 */
export function formatSignalMessage(
  pair: string,
  direction: "CALL" | "PUT",
  entryPrice: number,
  rsi: number | null,
  macd: number | null,
  timeframe: string,
  strength: string
): string {
  const emoji = direction === "CALL" ? "📈" : "📉";
  const strengthEmoji = strength === "STRONG" ? "🔥" : strength === "MODERATE" ? "⚡" : "⚠️";

  return `${emoji} ${strengthEmoji} SINAL ${direction}

📊 Par: <b>${pair}</b>
⏱️ Timeframe: <b>${timeframe}</b>
💰 Entrada: <b>$${entryPrice.toFixed(8)}</b>

📈 RSI: ${rsi ? rsi.toFixed(2) : "N/A"}
📊 MACD: ${macd ? macd.toFixed(8) : "N/A"}

Força: <b>${strength}</b>

⏰ Horário: ${new Date().toLocaleString("pt-BR")}`;
}

/**
 * Format result message for Telegram
 */
export function formatResultMessage(
  pair: string,
  direction: "CALL" | "PUT",
  result: "WIN" | "LOSS" | "DRAW",
  entryPrice: number,
  closePrice: number,
  martingaleLevel: number = 0
): string {
  const resultEmoji = result === "WIN" ? "✅" : result === "LOSS" ? "❌" : "⚪";
  const profitPercent = ((closePrice - entryPrice) / entryPrice) * 100;
  const martingaleText = martingaleLevel > 0 ? `\n🎯 Nível Martingale: ${martingaleLevel}` : "";

  return `${resultEmoji} RESULTADO: <b>${result}</b>

📊 Par: <b>${pair}</b>
📈 Direção: <b>${direction}</b>
💰 Entrada: $${entryPrice.toFixed(8)}
💰 Fechamento: $${closePrice.toFixed(8)}
📊 Variação: ${profitPercent > 0 ? "+" : ""}${profitPercent.toFixed(2)}%${martingaleText}

⏰ Horário: ${new Date().toLocaleString("pt-BR")}`;
}

/**
 * Send signal to Telegram channel
 */
export async function sendSignalToChannel(
  pair: string,
  direction: "CALL" | "PUT",
  entryPrice: number,
  rsi: number | null,
  macd: number | null,
  timeframe: string,
  strength: string
): Promise<string | null> {
  try {
    const bot = getTelegramBot();
    const channelId = ENV.telegramChannelId;

    if (!channelId) {
      throw new Error("TELEGRAM_CHANNEL_ID is not configured");
    }

    const message = formatSignalMessage(pair, direction, entryPrice, rsi, macd, timeframe, strength);

    const result = await bot.sendMessage(channelId, message, {
      parse_mode: "HTML",
    });

    return result.message_id.toString();
  } catch (error) {
    console.error("[Telegram] Error sending signal:", error);
    throw error;
  }
}

/**
 * Send result to Telegram channel
 */
export async function sendResultToChannel(
  pair: string,
  direction: "CALL" | "PUT",
  result: "WIN" | "LOSS" | "DRAW",
  entryPrice: number,
  closePrice: number,
  martingaleLevel: number = 0
): Promise<string | null> {
  try {
    const bot = getTelegramBot();
    const channelId = ENV.telegramChannelId;

    if (!channelId) {
      throw new Error("TELEGRAM_CHANNEL_ID is not configured");
    }

    const message = formatResultMessage(pair, direction, result, entryPrice, closePrice, martingaleLevel);

    const resultMsg = await bot.sendMessage(channelId, message, {
      parse_mode: "HTML",
    });

    return resultMsg.message_id.toString();
  } catch (error) {
    console.error("[Telegram] Error sending result:", error);
    throw error;
  }
}

/**
 * Send custom message to Telegram channel
 */
export async function sendCustomMessage(
  content: string,
  imageUrl?: string,
  linkUrl?: string
): Promise<string | null> {
  try {
    const bot = getTelegramBot();
    const channelId = ENV.telegramChannelId;

    if (!channelId) {
      throw new Error("TELEGRAM_CHANNEL_ID is not configured");
    }

    let result;

    if (imageUrl) {
      result = await bot.sendPhoto(channelId, imageUrl, {
        caption: content,
        parse_mode: "HTML",
      });
    } else if (linkUrl) {
      const messageWithLink = `${content}\n\n🔗 <a href="${linkUrl}">Clique aqui</a>`;
      result = await bot.sendMessage(channelId, messageWithLink, {
        parse_mode: "HTML",
      });
    } else {
      result = await bot.sendMessage(channelId, content, {
        parse_mode: "HTML",
      });
    }

    return result.message_id.toString();
  } catch (error) {
    console.error("[Telegram] Error sending custom message:", error);
    throw error;
  }
}

/**
 * Edit message in Telegram channel
 */
export async function editChannelMessage(
  messageId: string,
  content: string
): Promise<boolean> {
  try {
    const bot = getTelegramBot();
    const channelId = ENV.telegramChannelId;

    if (!channelId) {
      throw new Error("TELEGRAM_CHANNEL_ID is not configured");
    }

    await bot.editMessageText(content, {
      chat_id: channelId,
      message_id: parseInt(messageId),
      parse_mode: "HTML",
    });

    return true;
  } catch (error) {
    console.error("[Telegram] Error editing message:", error);
    return false;
  }
}
