import { describe, expect, it } from "vitest";
import axios from "axios";

describe("Telegram Bot Credentials", () => {
  it("should validate Telegram bot token and channel ID", async () => {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const channelId = process.env.TELEGRAM_CHANNEL_ID;

    expect(botToken).toBeDefined();
    expect(channelId).toBeDefined();

    // Test bot token format
    expect(botToken).toMatch(/^\d+:[\w-]+$/);

    // Test channel ID format (should start with -100)
    expect(channelId).toMatch(/^-100\d+$/);

    // Test API connectivity
    try {
      const response = await axios.get(
        `https://api.telegram.org/bot${botToken}/getMe`
      );

      expect(response.status).toBe(200);
      expect(response.data.ok).toBe(true);
      expect(response.data.result).toBeDefined();
      expect(response.data.result.username).toBe("sinaisbottock_bot");
    } catch (error) {
      throw new Error(
        `Failed to connect to Telegram API: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  });
});
