"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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

  return <section aria-labelledby="quick-transfer-heading" className="mb-8 rounded-2xl border border-border bg-muted/10 p-5 sm:p-7">
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div><h2 id="quick-transfer-heading" className="text-xl font-medium">Quick Transfer</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">One file or link, just for your devices. Automatically expires after 24 hours.</p></div>
      <button type="button" onClick={refresh} disabled={pending} className="rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-50">Refresh transfer</button>
    </div>
    {active && !expired ? <div className="mb-6 rounded-xl border border-border bg-background p-4">
      <p className="break-all font-medium">{transferLabel(active)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{active.kind === "file" ? `${((active.size || 0) / 1024 / 1024).toFixed(2)} MB` : "Private saved link"}</p>
      <p className="mt-3 font-mono text-sm" aria-label="Time remaining">{transferTimeLeft(active.expiresAt, now)} remaining</p>
      <a href={`/api/studio/quick-transfer/${active.id}`} target={active.kind === "link" ? "_blank" : undefined} rel="noreferrer" className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{active.kind === "file" ? "Download file" : "Open link"}</a>
    </div> : <p className="mb-5 text-sm text-muted-foreground">{expired ? "Your previous transfer has expired." : "No active transfer."}</p>}
    <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
      <fieldset disabled={pending || !snapshot} className="space-y-4">
        <legend className="mb-3 text-sm font-medium">{active && !expired ? "Replace transfer" : "Add a transfer"}</legend>
        <div className="flex gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="radio" name="transfer-kind" checked={mode === "file"} onChange={() => setMode("file")} />File</label>
          <label className="flex items-center gap-2"><input type="radio" name="transfer-kind" checked={mode === "link"} onChange={() => setMode("link")} />Link</label>
        </div>
        <div><label htmlFor="transfer-title" className="mb-2 block text-sm">Material name <span className="text-muted-foreground">(optional)</span></label>
          <input id="transfer-title" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} placeholder="Use the file name or link domain" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base" /></div>
        {mode === "file" ? <div><label htmlFor="transfer-file" className="mb-2 block text-sm">File</label>
          <input ref={fileInput} id="transfer-file" type="file" onChange={(event) => setFile(event.target.files?.[0] || null)} className="block w-full min-w-0 text-sm file:mr-3 file:rounded-lg file:border file:border-border file:bg-background file:px-3 file:py-2 file:text-foreground" />
          <p className="mt-2 text-xs text-muted-foreground">Up to 25 MB. For a folder, select a ZIP file.</p></div>
          : <div><label htmlFor="transfer-url" className="mb-2 block text-sm">HTTPS link</label>
            <input id="transfer-url" type="url" value={url} required maxLength={2048} onChange={(event) => setUrl(event.target.value)} placeholder="https://" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base" /></div>}
        <button type="submit" disabled={pending || !snapshot} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">{pending ? "Working…" : active && !expired ? "Replace transfer" : "Save transfer"}</button>
      </fieldset>
      <p className="text-xs leading-5 text-muted-foreground">A successful replacement restarts the countdown and removes the previous transfer.</p>
      <p role="status" className="text-sm">{status}</p><p role="alert" className="text-sm text-destructive">{error}</p>
    </form>
  </section>;
}
