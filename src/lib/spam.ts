import "server-only";
import { checkBotId } from "botid/server";

export type SpamVerdict = { isBot: boolean; signals: Record<string, unknown> };

/**
 * Vercel BotID Basic (free). Its verdict labels a submission; it only blocks
 * when SPAM_MODE=block. Never throws: a failed check is recorded, not fatal.
 */
export async function botVerdict(): Promise<SpamVerdict> {
  try {
    const bypass = process.env.BOTID_DEV_VERDICT as "HUMAN" | "BAD-BOT" | "GOOD-BOT" | undefined;
    const result = await checkBotId(bypass ? { developmentOptions: { bypass } } : undefined);
    return {
      isBot: result.isBot && !result.isVerifiedBot,
      signals: { botid: { isBot: result.isBot, isHuman: result.isHuman, isVerifiedBot: result.isVerifiedBot } },
    };
  } catch (err) {
    return { isBot: false, signals: { botid: "check-failed", error: String(err).slice(0, 200) } };
  }
}

export const spamMode = (): "label" | "block" => (process.env.SPAM_MODE === "block" ? "block" : "label");
