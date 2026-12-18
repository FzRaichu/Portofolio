"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { normalizeAccessCode } from "@/lib/code-input";
import { codeStatus, type StudioCode } from "@/lib/studio-codes-types";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";

const control = "min-h-11 w-full rounded-lg border border-border bg-background p-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const button = "min-h-11 rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50";
function draftOf(row: StudioCode | null) {
  return { code: row?.code || "", title: row?.title || "", destination_url: row?.destination_url || "", is_active: row?.is_active || false,
    expires_at: row?.expires_at ? new Date(row.expires_at).toISOString().slice(0, 19) : "" };
}
export function CodeEditor({ initial, now: initialNow }: { initial: StudioCode | null; now: number }) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(initial);
  const [draft, setDraft] = useState(() => draftOf(initial));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [conflict, setConflict] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [now, setNow] = useState(initialNow);
  const cancelDelete = useRef<HTMLButtonElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const submitLock = useRef(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(draftOf(confirmed));
  const readOnly = confirmed !== null && confirmed.type !== "hyperlink";
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => {
    if (!dirty) return;
    const unload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    const leave = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (anchor instanceof HTMLAnchorElement && anchor.target !== "_blank" && !window.confirm("Leave and discard unsaved code changes?")) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener("beforeunload", unload); document.addEventListener("click", leave, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", leave, true); };
  }, [dirty]);
  function change(key: keyof typeof draft, value: string | boolean) { setDraft(previous => ({ ...previous, [key]: value })); setMessage(""); }
  async function reload() {
    if (!confirmed || submitLock.current || (dirty && !window.confirm("Discard your draft and load the latest saved code?"))) return;
    submitLock.current = true; setPending(true); setError("");
    try {
      const response = await fetch(`/api/studio/codes/${confirmed.id}`, { cache: "no-store" });
      const row = await response.json();
      if (!response.ok) throw new Error(row.error || "Couldn’t load saved data.");
      setConfirmed(row); setDraft(draftOf(row)); setFields({}); setConflict(false); setDeleting(false); setMessage("Latest saved code loaded.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t load saved data."); }
    finally { setPending(false); submitLock.current = false; }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current || readOnly || (!dirty && confirmed)) return;
    setError(""); setMessage(""); setFields({}); setConflict(false);
    let expiry: string | null = null;
    if (draft.expires_at) {
      const date = new Date(`${draft.expires_at}Z`);
      if (!Number.isFinite(date.getTime())) { setFields({ expires_at: "Enter a valid UTC date and time." }); setError("Check the expiry."); return; }
      expiry = date.toISOString();
    }
    submitLock.current = true; setPending(true);
    try {
      const response = await fetch(confirmed ? `/api/studio/codes/${confirmed.id}` : "/api/studio/codes", {
        method: confirmed ? "PATCH" : "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, expires_at: expiry, ...(confirmed ? { version: confirmed.version } : {}) }),
      });
      const row = await response.json();
      if (!response.ok) { setFields(row.fields || {}); setConflict(response.status === 409 && !row.fields?.code); throw new Error(row.error || "Couldn’t save. Your draft is still here."); }
      const created = !confirmed;
      setConfirmed(row); setDraft(draftOf(row)); setNow(Date.now()); setMessage("Saved to the database.");
      if (created) router.replace(`/studio/codes/${row.id}`);
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t reach the server. Reload saved data before retrying."); }
    finally { setPending(false); submitLock.current = false; }
  }
  async function remove() {
    if (!confirmed || readOnly || submitLock.current) return;
    submitLock.current = true; setPending(true); setError("");
    try {
      const response = await fetch(`/api/studio/codes/${confirmed.id}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: confirmed.version }) });
      const result = await response.json();
      if (!response.ok) { setConflict(response.status === 409); throw new Error(result.error || "Couldn’t delete this code."); }
      router.push("/studio/codes"); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t reach the server. Reload saved data before retrying."); setPending(false); submitLock.current = false; }
  }
  if (readOnly && confirmed) return <div className="rounded-xl border border-border p-5"><dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 text-sm"><dt>Title</dt><dd className="break-words">{confirmed.title}</dd><dt>Type</dt><dd>{confirmed.type} · Read-only</dd><dt>Status</dt><dd>{codeStatus(confirmed, now)}</dd><dt>Expires (UTC)</dt><dd>{confirmed.expires_at ? new Date(confirmed.expires_at).toISOString() : "No expiration"}</dd></dl><p className="mt-6 text-sm text-muted-foreground">{confirmed.type === "owner" ? "Disabling a login entrance and revoking active owner sessions are separate operations. Session controls remain on Studio home." : "Existing public artwork is preserved. This page does not create or publish private gift content."}</p></div>;
  return <>
    <form onSubmit={save} className="space-y-5" aria-busy={pending}>
      {confirmed && <p className="text-sm text-muted-foreground">Saved status: {codeStatus(confirmed, now)} · Version {confirmed.version}</p>}
      <fieldset disabled={pending} className="space-y-5 rounded-xl border border-border p-5 sm:p-6">
        <legend className="px-2 text-sm font-medium">Hyperlink</legend>
        {([{ key: "code", label: "Code", max: 128, hint: "3–32 characters after normalization. Letters, numbers, hyphens and underscores." }, { key: "title", label: "Title", max: 120, hint: "A private label to recognize this route." }, { key: "destination_url", label: "HTTPS destination", max: 2048, hint: "The resolver uses this saved destination only." }] as const).map(({ key, label, max, hint }) => <div key={key}>
          <label htmlFor={`edit-${key}`} className="mb-2 block text-sm font-medium">{label}</label>
          <input id={`edit-${key}`} type={key === "destination_url" ? "url" : "text"} required maxLength={max} value={draft[key]} onChange={e => change(key, e.target.value)} autoCapitalize={key === "code" ? "characters" : "off"} autoComplete="off" spellCheck={false} aria-invalid={!!fields[key]} aria-describedby={`${key}-hint`} className={control} />
          <p id={`${key}-hint`} className={`mt-2 text-xs leading-5 ${fields[key] ? "text-destructive" : "text-muted-foreground"}`}>{fields[key] || (key === "code" && draft.code ? `Saved form: ${normalizeAccessCode(draft.code) || "Invalid code"}. ` : "") + hint}</p>
        </div>)}
        <div><label htmlFor="edit-expiry" className="mb-2 block text-sm font-medium">Expires at (UTC, optional)</label>
          <input id="edit-expiry" type="datetime-local" step="1" value={draft.expires_at} onChange={e => change("expires_at", e.target.value)} aria-invalid={!!fields.expires_at} aria-describedby="expiry-hint" className={`${control} min-w-0 max-w-full`} />
          <div className="mt-2 flex flex-wrap items-center gap-3"><p id="expiry-hint" className={`text-xs ${fields.expires_at ? "text-destructive" : "text-muted-foreground"}`}>{fields.expires_at || "UTC time. Leave empty for no expiration; past dates make active codes expired."}</p>{draft.expires_at && <button type="button" className="min-h-10 text-sm underline underline-offset-4" onClick={() => change("expires_at", "")}>Clear expiration</button>}</div>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={draft.is_active} onChange={e => change("is_active", e.target.checked)} className="size-4 accent-primary" />Active — allow this code to redirect until expiration</label>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || (!!confirmed && !dirty)} className="min-h-11 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">{pending ? "Working…" : confirmed ? "Save changes" : "Create hyperlink"}</button>
        <button type="button" disabled={pending || !dirty} className={button} onClick={() => { if (window.confirm("Discard unsaved changes?")) { setDraft(draftOf(confirmed)); setFields({}); setError(""); setMessage(""); setConflict(false); } }}>Discard changes</button>
        {confirmed && <button type="button" onClick={reload} disabled={pending} className={button}>Reload saved code</button>}
      </div>
      <p role="status" className="text-sm text-muted-foreground">{message || (dirty ? "Unsaved changes" : "")}</p>
      {!deleting && <p role="alert" className="text-sm text-destructive empty:hidden">{error}</p>}
      {conflict && !deleting && <p className="text-sm">Your draft is preserved. Reload saved code to review the latest version.</p>}
    </form>
    {confirmed && <div className="mt-10 border-t border-border pt-6"><button ref={deleteButton} type="button" disabled={pending || dirty} onClick={() => { setError(""); setConflict(false); setDeleting(true); }} className="min-h-11 text-sm text-destructive underline underline-offset-4 disabled:opacity-50">Delete code</button><p className="mt-1 text-xs text-muted-foreground">{dirty ? "Save or discard changes before deleting." : "Permanently removes this route. The external destination is not deleted."}</p></div>}
    <Dialog open={deleting} onOpenChange={open => { if (!open && !pending) setDeleting(false); }} disablePointerDismissal={pending}>
      <DialogContent initialFocus={cancelDelete} finalFocus={deleteButton} showCloseButton={!pending}>
        <DialogTitle>Delete hyperlink code?</DialogTitle>
        <DialogDescription>Remove <span className="break-all font-medium">{confirmed?.code}</span>? Future code lookups will fail. Anyone who already knows the destination URL can still open it. This cannot be undone.</DialogDescription>
        <p role="alert" className="text-sm text-destructive empty:hidden">{error}</p>
        {conflict && <button disabled={pending} onClick={reload} className="text-sm underline">Reload saved code</button>}
        <DialogFooter><DialogClose ref={cancelDelete} disabled={pending} className={button}>Cancel</DialogClose><button type="button" onClick={remove} disabled={pending || conflict} className="min-h-11 rounded-lg bg-destructive px-4 py-2 text-sm text-white disabled:opacity-50">{pending ? "Deleting…" : "Delete permanently"}</button></DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
