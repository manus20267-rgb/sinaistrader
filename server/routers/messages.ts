import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { messages } from "../../drizzle/schema";
import { sendCustomMessage } from "../services/telegram";
import { desc } from "drizzle-orm";

export const messagesRouter = router({
  // Send custom message to channel
  send: protectedProcedure
    .input(
      z.object({
        type: z.enum(["TEXT", "BANNER", "LINK"]),
        content: z.string().min(1).max(1000),
        imageUrl: z.string().url().optional(),
        linkUrl: z.string().url().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Only admins can send messages");
      }

      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Send to Telegram
        const messageId = await sendCustomMessage(
          input.content,
          input.imageUrl,
          input.linkUrl
        );

        // Save to database
        await db.insert(messages).values({
          type: input.type,
          content: input.content,
          imageUrl: input.imageUrl,
          linkUrl: input.linkUrl,
          telegramMessageId: messageId,
          sentBy: ctx.user.id,
        });

        return { success: true, messageId };
      } catch (error) {
        throw new Error(
          error instanceof Error ? error.message : "Erro ao enviar mensagem"
        );
      }
    }),

  // Get message history
  getHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Only admins can view message history");
      }

      const db = await getDb();
      if (!db) return [];

      return await db
        .select()
        .from(messages)
        .orderBy(desc(messages.createdAt))
        .limit(input.limit)
        .offset(input.offset);
    }),
});
