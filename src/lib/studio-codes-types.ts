export type CodeKind = "owner" | "hyperlink" | "gift";
export type StudioCode = {
  id: string; code: string; type: CodeKind; title: string;
  destination_url: string | null; is_active: boolean; expires_at: string | null;
  created_at: string; updated_at: string; version: number;
};
export type HyperlinkInput = {
  code: string; title: string; destination_url: string; is_active: boolean; expires_at: string | null;
};
export function codeStatus(row: Pick<StudioCode, "is_active" | "expires_at">, now: number) {
  if (!row.is_active) return "Inactive";
  return row.expires_at && Date.parse(row.expires_at) <= now ? "Expired" : "Active";
}
