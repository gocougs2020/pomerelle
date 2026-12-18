import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins";
import { after } from "next/server";
import { createElement } from "react";
import { db } from "@/db";
import { account, rateLimit, session, user, verification } from "@/db/schema";
import { sendEmail } from "@/lib/email";
import SignInCodeEmail from "@/emails/sign-in-code";

export const CODE_TTL_SECONDS = 15 * 60;

/**
 * Staff sign-in. Only the emailed-code plugin is enabled; sign-up is off, so a
 * code is only ever sent to, and only signs in, an existing staff account.
 * Staff accounts are created by an Owner in Admin > Staff (or seeded from
 * ADMIN_EMAILS); see src/lib/users.ts.
 */
export const auth = betterAuth({
  appName: "Pomerelle Admin",
  baseURL: process.env.NEXT_PUBLIC_SITE_URL ?? process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification, rateLimit },
  }),
  emailAndPassword: { enabled: false },
  user: {
    additionalFields: {
      // input: false — nobody can set their own role through the sign-in API.
      role: { type: "string", required: false, defaultValue: "editor", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days in this browser
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 60,
  },
  advanced: {
    // Send the code after the response, so known and unknown addresses take the same time.
    backgroundTasks: { handler: (promise) => after(promise) },
  },
  plugins: [
    emailOTP({
      disableSignUp: true,
      otpLength: 6,
      expiresIn: CODE_TTL_SECONDS,
      allowedAttempts: 5,
      storeOTP: "hashed",
      async sendVerificationOTP({ email, otp, type }) {
        if (type !== "sign-in") return;
        await sendEmail({
          to: email,
          subject: `${otp} is your Pomerelle sign-in code`,
          react: createElement(SignInCodeEmail, { code: otp, minutes: CODE_TTL_SECONDS / 60 }),
        });
      },
    }),
    nextCookies(), // must stay last
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
