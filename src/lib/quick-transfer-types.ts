export const TRANSFER_MAX_BYTES = 25 * 1024 * 1024;
export type TransferItem = {
  id: string; kind: "file" | "link"; title: string | null; fileName: string | null;
  size: number | null; url: string | null; createdAt: string; expiresAt: string;
};
export type TransferSnapshot = { version: number; serverNow: string; active: TransferItem | null };

export function transferLabel(item: TransferItem) {
  return item.title || item.fileName || (item.url ? new URL(item.url).hostname : "Quick Transfer");
}

export function transferTimeLeft(expiresAt: string, now: number) {
  const seconds = Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
  return `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
