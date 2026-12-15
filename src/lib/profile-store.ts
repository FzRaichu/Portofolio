import "server-only";
import { cache } from "react";
import { Redis } from "@upstash/redis";
import { ownerRpc } from "@/lib/owner-db";
import { defaultSiteContent, EDITABLE_FIELDS, validateContentField, type SiteContent, type ProfileSnapshot, type ProfileField } from "@/lib/site-content";

export function profileScope() {
  const scope = process.env.SITE_CONTENT_SCOPE || (process.env.NODE_ENV === "production" ? "production" : "development");
  if (!/^[A-Za-z0-9_.:-]{1,120}$/.test(scope)) throw new Error("Profile configuration unavailable");
  return scope;
}

export function profileCacheTag() { return `site-profile:${profileScope()}`; }

function safeContent(value: unknown): SiteContent {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Profile storage unavailable");
  const content = { ...defaultSiteContent };
  for (const field of EDITABLE_FIELDS) {
    const stored = (value as Record<string, unknown>)[field];
    if (stored === undefined) continue;
    if (typeof stored !== "string" || validateContentField(field, stored)) throw new Error("Profile storage unavailable");
    content[field] = stored;
  }
  return content;
}

async function initialContent(): Promise<SiteContent> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url && !token) return { ...defaultSiteContent };
  if (!url || !token) throw new Error("Legacy profile storage unavailable");
  // One-time import on first save; never replace existing edits with defaults on a read failure.
  const redis = new Redis({ url, token });
  const [stored, fields] = await Promise.all([
    redis.get<Partial<SiteContent>>("portfolio:site-content"),
    redis.hgetall<Partial<SiteContent>>("portfolio:site-content:fields"),
  ]);
  return safeContent({ ...defaultSiteContent, ...stored, ...fields });
}

export function parseProfileRecord(row: unknown): ProfileSnapshot {
  if (!row || typeof row !== "object") throw new Error("Profile storage unavailable");
  const record = row as Record<string, unknown>;
  if (!Number.isSafeInteger(record.version) || Number(record.version) < 1 ||
    typeof record.updated_at !== "string" || !Number.isFinite(Date.parse(record.updated_at))) throw new Error("Profile storage unavailable");
  return { content: safeContent(record.content), version: Number(record.version), updatedAt: record.updated_at };
}

export async function readProfile(fresh = true): Promise<ProfileSnapshot> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Profile storage unavailable");
  const url = new URL("/rest/v1/site_profile", base);
  if (url.protocol !== "https:") throw new Error("Profile storage unavailable");
  url.search = new URLSearchParams({ select: "content,version,updated_at", scope: `eq.${profileScope()}`, limit: "1" }).toString();
  try {
    const response = await fetch(url, {
      headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}) },
      ...(fresh ? { cache: "no-store" as const } : { cache: "force-cache" as const, next: { tags: [profileCacheTag()], revalidate: 300 } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Profile storage unavailable");
    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) throw new Error("Profile storage unavailable");
    if (!rows.length) return { content: await initialContent(), version: 0, updatedAt: null };
    return parseProfileRecord(rows[0]);
  } catch { throw new Error("Profile storage unavailable"); }
}

// Shared by metadata/layout for one request. The fetch Data Cache shares public
// content across requests; no component makes its own database request.
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try { return (await readProfile(false)).content; }
  catch { return { ...defaultSiteContent }; } // Public-only cold-cache fallback; never used by the editor.
});

export class ProfileConflictError extends Error {}

export async function saveProfile(patch: Partial<Record<ProfileField, string>>, version: number): Promise<ProfileSnapshot> {
  const initial = version === 0 ? await readProfile(true) : null;
  if (initial && initial.version !== 0) throw new ProfileConflictError("Profile changed in another tab. Reload the latest version before saving.");
  const row = await ownerRpc<unknown>("save_site_profile", {
    p_scope: profileScope(), p_version: version, p_patch: patch, p_initial: initial?.content || defaultSiteContent,
  });
  if (row === null) throw new ProfileConflictError("Profile changed in another tab. Reload the latest version before saving.");
  return parseProfileRecord(row);
}
