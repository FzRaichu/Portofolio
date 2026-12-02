"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { resolveCode } from "@/lib/code-routes";
import { allowCodeAttempt } from "@/lib/code-rate-limit";

export async function submitCode(_previous: { message: string }, formData: FormData): Promise<{ message: string }> {
  const requestHeaders = await headers();
  // Vercel overwrites this header. Elsewhere share a bucket rather than trusting a spoofed IP.
  const identity = process.env.VERCEL === "1"
    ? requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown"
    : "local";
  if (!(await allowCodeAttempt(identity))) return { message: "Too many attempts. Please wait a minute and try again." };
  const result = await resolveCode(formData.get("code"));
  if (result.message !== undefined) return { message: result.message };
  redirect(result.destination);
}
