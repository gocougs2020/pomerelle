import "server-only";
import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "./auth";
import { hitRateLimit } from "./rate-limit";
import { getClientIp } from "./request";

/**
 * Sign-in with an emailed 6-digit code. Both steps run as Server Actions;
 * the Better Auth HTTP endpoints for them are not exposed. The answer to
 * "send me a code" is the same whether or not the address belongs to staff.
 */

export const RESEND_AFTER_SECONDS = 30;
export const MAX_SENDS = 4; // the first code plus 3 resends, per 15 minutes

const emailSchema = z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(200));
const codeSchema = z.string().transform((v) => v.replace(/\D/g, "")).pipe(z.string().length(6));

export type RequestCodeResult =
  | { ok: true; email: string; sendsLeft: number }
  | { ok: false; message: string; field?: "email" };

export async function requestSignInCode(rawEmail: unknown): Promise<RequestCodeResult> {
  const parsed = emailSchema.safeParse(rawEmail);
  if (!parsed.success) return { ok: false, field: "email", message: "Enter your email address, like name@pomerelle.com." };
  const email = parsed.data;
  const ip = await getClientIp();

  const [byIp, byEmail] = await Promise.all([
    hitRateLimit(`signin:send:ip:${ip}`, 10, 15 * 60),
    hitRateLimit(`signin:send:email:${email}`, MAX_SENDS, 15 * 60),
  ]);
  if (!byIp.ok || !byEmail.ok) {
    const minutes = Math.ceil(Math.max(byIp.ok ? 0 : byIp.retryAfterSeconds, byEmail.ok ? 0 : byEmail.retryAfterSeconds) / 60);
    return { ok: false, message: `That's a lot of codes in a short time. Wait ${minutes} minute${minutes === 1 ? "" : "s"} and try again.` };
  }

  try {
    await auth.api.sendVerificationOTP({ body: { email, type: "sign-in" }, headers: await headers() });
  } catch (err) {
    console.error("sign-in: send failed", err);
    return { ok: false, message: "The code couldn't be sent because of a server problem. Try again in a minute." };
  }
  return { ok: true, email, sendsLeft: Math.max(0, MAX_SENDS - byEmail.count) };
}

export type VerifyCodeResult = { ok: true } | { ok: false; message: string; expired?: boolean };

export async function verifySignInCode(rawEmail: unknown, rawCode: unknown): Promise<VerifyCodeResult> {
  const email = emailSchema.safeParse(rawEmail);
  const code = codeSchema.safeParse(typeof rawCode === "string" ? rawCode : "");
  if (!email.success) return { ok: false, message: "Start again and enter your email address.", expired: true };
  if (!code.success) return { ok: false, message: "Enter the 6-digit code from the email." };

  const ip = await getClientIp();
  const limit = await hitRateLimit(`signin:verify:ip:${ip}`, 30, 15 * 60);
  if (!limit.ok) return { ok: false, message: "Too many tries from this network. Wait 15 minutes and try again." };

  try {
    await auth.api.signInEmailOTP({ body: { email: email.data, otp: code.data }, headers: await headers() });
    return { ok: true };
  } catch (err) {
    if (isAPIError(err)) {
      const message = String(err.body?.message ?? err.message);
      if (/expired/i.test(message)) return { ok: false, expired: true, message: "That code has expired. Send a new one." };
      if (/too many/i.test(message)) return { ok: false, expired: true, message: "Too many wrong tries for that code. Send a new one." };
      return { ok: false, message: "That code didn't work. Check the latest email and try again." };
    }
    console.error("sign-in: verify failed", err);
    return { ok: false, message: "Sign-in failed because of a server problem. Try again in a minute." };
  }
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
}
