"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Download, FileText, Link2, RefreshCw, Upload } from "lucide-react";
import { TRANSFER_MAX_BYTES, transferLabel, transferTimeLeft, type TransferSnapshot } from "@/lib/quick-transfer-types";

export function QuickTransferPanel({ initial }: { initial: TransferSnapshot | null }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [mode, setMode] = useState<"file" | "link">("file");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(initial ? "" : "Quick Transfer is unavailable. Try refreshing it.");
  const [status, setStatus] = useState("");
  const [now, setNow] = useState(initial ? Date.parse(initial.serverNow) : 0);
  const clockOffset = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const active = snapshot?.active;
  const expired = !!active && now >= Date.parse(active.expiresAt);

  useEffect(() => {
    clockOffset.current = initial ? Date.parse(initial.serverNow) - Date.now() : 0;
    const timer = window.setInterval(() => setNow(Date.now() + clockOffset.current), 1000);
    return () => window.clearInterval(timer);
  }, [initial]);

  function accept(result: TransferSnapshot) {
    setSnapshot(result);
    clockOffset.current = Date.parse(result.serverNow) - Date.now();
    setNow(Date.parse(result.serverNow));
  }

  async function api(body?: Record<string, unknown>) {
    const response = await fetch("/api/studio/quick-transfer", body ? {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    } : { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Quick Transfer is unavailable. Please refresh and try again.");
    return result;
  }

  async function refresh() {
    if (pending) return;
    setPending(true); setError(""); setStatus("");
    try { accept(await api()); setStatus("Transfer refreshed."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn't refresh the transfer."); }
    finally { setPending(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !snapshot) return;
    if (mode === "file" && (!file || file.size < 1 || file.size > TRANSFER_MAX_BYTES)) { setError("Select one nonempty file up to 25 MB."); return; }
    setPending(true); setError(""); setStatus("");
    let intentId: string | undefined;
    try {
      let result: TransferSnapshot;
      if (mode === "link") {
        result = await api({ action: "link", version: snapshot.version, title, url: url.trim() });
      } else {
        const intent = await api({ action: "prepare", version: snapshot.version, title, fileName: file!.name, size: file!.size });
        intentId = intent.id;
        setStatus("Uploading file…");
        const upload = await fetch(intent.uploadUrl, {
          method: "PUT", body: file, credentials: "omit", referrerPolicy: "no-referrer",
          headers: { "Content-Type": "application/octet-stream", "cache-control": "no-store", "x-upsert": "false" },
        });
        if (!upload.ok) throw new Error("The file upload failed. Your selected file is still here; try again.");
        setStatus("Verifying upload…");
        result = await api({ action: "complete", id: intentId });
      }
      accept(result); setTitle(""); setUrl(""); setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setStatus("Transfer ready. Available for 24 hours on your signed-in devices.");
    } catch (cause) {
      if (intentId) await api({ action: "abandon", id: intentId }).catch(() => {});
      setStatus(""); setError(cause instanceof Error ? cause.message : "Couldn't save. Refresh to check the current transfer before retrying.");
    } finally { setPending(false); }
  }

  return <section aria-labelledby="quick-transfer-heading" className="mb-8 overflow-hidden rounded-2xl border border-border bg-muted/10">
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
      <div><h2 id="quick-transfer-heading" className="text-xl font-medium">Quick Transfer</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">One private file or link. Ready on your devices for 24 hours.</p></div>
      <button type="button" onClick={refresh} disabled={pending} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-muted/40 disabled:opacity-50"><RefreshCw aria-hidden="true" size={14} />Refresh transfer</button>
    </div>
    <div className="px-4 pb-6 sm:px-8 sm:pb-8">
      {active && !expired ? <div className="rounded-xl border border-primary/35 bg-primary/5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/15 px-5 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Current transfer</p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"><Check aria-hidden="true" size={12} />{active.kind === "file" ? "Ready to download" : "Ready to open"}</span>
        </div>
        <div className="grid grid-cols-2 items-center gap-x-6 gap-y-5 p-5 lg:grid-cols-[minmax(0,1fr)_5rem_9rem_auto] lg:p-6">
          <div className="col-span-2 flex min-w-0 items-center gap-4 lg:col-span-1">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">{active.kind === "file" ? <FileText aria-hidden="true" size={24} strokeWidth={1.5} /> : <Link2 aria-hidden="true" size={24} strokeWidth={1.5} />}</span>
            <div className="min-w-0"><p className="text-lg font-medium leading-snug [overflow-wrap:anywhere]">{transferLabel(active)}</p>
              <p className="mt-1 text-xs text-muted-foreground [overflow-wrap:anywhere]">{active.kind === "file" ? (active.title ? active.fileName : "Private file") : "Private saved link"}</p></div>
          </div>
          <div><p className="mb-1.5 text-xs text-muted-foreground">{active.kind === "file" ? "Size" : "Type"}</p>
            <p className="text-sm font-medium">{active.kind === "file" ? formatSize(active.size || 0) : "HTTPS link"}</p></div>
          <div className="text-right lg:text-center"><p className="mb-1.5 text-xs text-muted-foreground">Time remaining</p>
            <p className="font-mono text-lg font-medium tabular-nums tracking-wide" aria-label="Time remaining">{transferTimeLeft(active.expiresAt, now)}</p></div>
          <a href={`/api/studio/quick-transfer/${active.id}`} target={active.kind === "link" ? "_blank" : undefined} rel="noreferrer" className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 lg:col-span-1">{active.kind === "file" ? <Download aria-hidden="true" size={16} /> : <ArrowUpRight aria-hidden="true" size={16} />}{active.kind === "file" ? "Download file" : "Open link"}</a>
        </div>
      </div> : <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-background/40 px-5 py-8 text-center">
        <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted/50 text-muted-foreground"><Upload aria-hidden="true" size={20} strokeWidth={1.5} /></span>
        <p className="font-medium">{!snapshot ? "Transfer unavailable" : expired ? "Your previous transfer has expired." : "No active transfer."}</p>
        <p className="mt-1 text-sm text-muted-foreground">{!snapshot ? "Refresh to try again." : "Add a file or link below to pick it up on another device."}</p>
      </div>}
    </div>
    <form onSubmit={submit} className="border-t border-border px-5 py-6 sm:px-8" aria-busy={pending}>
      <fieldset disabled={pending || !snapshot} className="min-w-0">
        <legend className="sr-only">{active && !expired ? "Replace transfer" : "Add a transfer"}</legend>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-medium">{active && !expired ? "Send a new transfer" : "Add a transfer"}</p>
          <div className="inline-flex gap-1 rounded-lg border border-border bg-background/50 p-1 text-sm">
            <label className={`flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring ${mode === "file" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><input className="sr-only" type="radio" name="transfer-kind" checked={mode === "file"} onChange={() => setMode("file")} /><FileText aria-hidden="true" size={14} />File</label>
            <label className={`flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring ${mode === "link" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><input className="sr-only" type="radio" name="transfer-kind" checked={mode === "link"} onChange={() => setMode("link")} /><Link2 aria-hidden="true" size={14} />Link</label>
          </div>
        </div>
        <div className="grid min-w-0 gap-5 md:grid-cols-2">
          <div className="min-w-0"><label htmlFor="transfer-title" className="mb-2 block text-sm">Material name <span className="text-muted-foreground">(optional)</span></label>
            <input id="transfer-title" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} placeholder="Use the file name or link domain" className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base" /></div>
          {mode === "file" ? <div className="min-w-0"><label htmlFor="transfer-file" className="mb-2 block text-sm">File</label>
            <input ref={fileInput} id="transfer-file" type="file" onChange={(event) => setFile(event.target.files?.[0] || null)} className="block min-h-11 w-full min-w-0 rounded-lg border border-dashed border-border bg-background text-sm text-muted-foreground file:mr-3 file:min-h-11 file:cursor-pointer file:border-0 file:border-r file:border-border file:bg-muted/30 file:px-3 file:text-foreground" />
            <p className="mt-2 text-xs text-muted-foreground">Up to 25 MB. For a folder, select a ZIP file.</p></div>
            : <div className="min-w-0"><label htmlFor="transfer-url" className="mb-2 block text-sm">HTTPS link</label>
              <input id="transfer-url" type="url" value={url} required maxLength={2048} onChange={(event) => setUrl(event.target.value)} placeholder="https://" className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base" /></div>}
        </div>
        <div className="mt-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <p className="max-w-sm text-xs leading-5 text-muted-foreground">A successful replacement restarts the countdown and removes the previous transfer.</p>
          <button type="submit" disabled={pending || !snapshot} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted/40 disabled:opacity-50"><Upload aria-hidden="true" size={16} />{pending ? "Working…" : active && !expired ? "Replace transfer" : "Save transfer"}</button>
        </div>
      </fieldset>
      <p role="status" className="text-sm text-muted-foreground empty:hidden not-empty:mt-4">{status}</p><p role="alert" className="text-sm text-destructive empty:hidden not-empty:mt-4">{error}</p>
    </form>
  </section>;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Number((bytes / 1024).toFixed(1))} KB`;
  return `${Number((bytes / 1024 / 1024).toFixed(1))} MB`;
}
