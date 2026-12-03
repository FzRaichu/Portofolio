"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { resolveCode } from "@/lib/code-routes";
import { allowCodeAttempt } from "@/lib/code-rate-limit";
import { createGiftPlaceholderToken, GIFT_COOKIE, GIFT_MAX_AGE } from "@/lib/gift-placeholder";

export async function submitCode(_previous: { message: string }, formData: FormData): Promise<{ message: string }> {
  const requestHeaders = await headers();
  // Vercel overwrites this header. Elsewhere share a bucket rather than trusting a spoofed IP.
  const identity = process.env.VERCEL === "1"
    ? requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown"
    : "local";
  if (!(await allowCodeAttempt(identity))) return { message: "Too many attempts. Please wait a minute and try again." };
  const result = await resolveCode(formData.get("code"));
  if (result.message !== undefined) return { message: result.message };
  if (result.giftRouteId) {
    try {
      const token = createGiftPlaceholderToken(result.giftRouteId);
      (await cookies()).set(GIFT_COOKIE, token, {
        httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
        path: "/birthday", maxAge: GIFT_MAX_AGE,
      });
    } catch {
      return { message: "Code access is temporarily unavailable. Please try again later." };
    }
  }
  redirect(result.destination);
}
