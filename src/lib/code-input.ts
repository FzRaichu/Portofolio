/** Canonical access-code format, shared by the gate and Studio. */
export function normalizeAccessCode(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 128) return null;
  const code = input.trim().toUpperCase().replace(/ +/g, "-");
  return /^[A-Z0-9][A-Z0-9_-]{1,30}[A-Z0-9]$/.test(code) ? code : null;
}

export function httpsDestination(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 2048 || /[\s\u0000-\u001f\u007f]/.test(input) || !/^https:\/\//i.test(input)) return null;
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || url.username || url.password || url.href.length > 2048) return null;
    return url.href;
  } catch { return null; }
}
