"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { codeStatus, type StudioCode } from "@/lib/studio-codes-types";

const control = "min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export function CodesList({ initial, now: initialNow }: { initial: StudioCode[] | null; now: number }) {
  const [codes, setCodes] = useState(initial);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [now, setNow] = useState(initialNow);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(initial === null ? "Code storage is unavailable. Try loading again." : "");
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  async function reload() {
    if (pending) return;
    setPending(true); setError("");
    try {
      const response = await fetch("/api/studio/codes", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Couldn’t load codes.");
      setCodes(data.codes); setNow(Date.now());
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t reach the server. Try again."); }
    finally { setPending(false); }
  }
  const search = query.trim().toLowerCase();
  const visible = (codes || []).filter(row => (kind === "all" || row.type === kind) && (status === "all" || codeStatus(row, now) === status) && (row.code.toLowerCase().includes(search.replace(/ +/g, "-")) || row.title.toLowerCase().includes(search)));
  return <div className="space-y-5" aria-busy={pending}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link href="/studio/codes/new" className="rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground">New hyperlink</Link>
      <button onClick={reload} disabled={pending} className="min-h-11 rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50">{pending ? "Loading…" : codes === null ? "Try again" : "Refresh codes"}</button>
    </div>
    <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
      <div><label htmlFor="code-search" className="mb-2 block text-sm">Search code or title</label><input id="code-search" type="search" value={query} onChange={e => setQuery(e.target.value)} className={control} /></div>
      <div><label htmlFor="code-kind" className="mb-2 block text-sm">Type</label><select id="code-kind" value={kind} onChange={e => setKind(e.target.value)} className={control}><option value="all">All types</option><option value="hyperlink">Hyperlink</option><option value="owner">Owner</option><option value="gift">Gift (read-only)</option></select></div>
      <div><label htmlFor="code-status" className="mb-2 block text-sm">Status</label><select id="code-status" value={status} onChange={e => setStatus(e.target.value)} className={control}><option value="all">All statuses</option><option>Active</option><option>Inactive</option><option>Expired</option></select></div>
    </div>
    <p role="alert" className="text-sm text-destructive empty:hidden">{error}{error && codes !== null ? " Previously loaded codes are still shown." : ""}</p>
    <p role="status" className="text-sm text-muted-foreground">{pending ? "Loading saved data…" : codes === null ? "No saved data loaded." : `${visible.length} of ${codes.length} codes`}</p>
    {codes !== null && (visible.length ? <div className="overflow-hidden rounded-xl border border-border">
      <div className="hidden grid-cols-[2fr_1fr_1fr_1.5fr] gap-4 border-b border-border bg-muted/30 px-5 py-3 text-xs text-muted-foreground sm:grid" aria-hidden="true"><span>Code / title</span><span>Type</span><span>Status</span><span>Expires (UTC)</span></div>
      <ul className="divide-y divide-border">{visible.map(row => <li key={row.id}><Link href={`/studio/codes/${row.id}`} className="grid min-w-0 gap-3 p-5 transition-colors hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring sm:grid-cols-[2fr_1fr_1fr_1.5fr] sm:items-center">
        <div className="min-w-0"><span className="block break-all font-mono text-sm font-medium">{row.code}</span><span className="mt-1 block break-words text-sm text-muted-foreground">{row.title}</span></div>
        <span className="text-sm capitalize">{row.type}{row.type !== "hyperlink" && <span className="block text-xs text-muted-foreground">Read-only</span>}</span>
        <span className="text-sm">{codeStatus(row, now)}</span>
        <span className="text-sm text-muted-foreground">{row.expires_at ? `${new Date(row.expires_at).toISOString().slice(0, 16).replace("T", " ")} UTC` : "No expiration"}</span>
      </Link></li>)}</ul>
    </div> : <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">{codes.length ? "No codes match your search and filters." : "No access codes yet. Create your first hyperlink code."}</div>)}
  </div>;
}
