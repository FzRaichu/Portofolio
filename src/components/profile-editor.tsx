"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PROFILE_FIELDS, validateContentField, type ProfileField, type ProfileSnapshot } from "@/lib/site-content";

const groups: { title: string; fields: { key: ProfileField; label: string; hint?: string }[] }[] = [
  { title: "Public profile", fields: [
    { key: "name", label: "Name" }, { key: "role", label: "Role", hint: "Used in your browser title and terminal introduction." },
    { key: "tagline", label: "Tagline", hint: "Used in the page description and terminal introduction." },
    { key: "bio", label: "Bio", hint: "An additional biography below your current study and work. Separate paragraphs with a blank line." },
    { key: "location", label: "Location" },
  ] },
  { title: "Education", fields: [
    { key: "studyTitle", label: "Currently studying" }, { key: "studyMajor", label: "Major / specialization" },
    { key: "education", label: "Education details", hint: "Optional qualification or school shown in About." },
  ] },
  { title: "Current work", fields: [
    { key: "workTitle", label: "Job title" }, { key: "workType", label: "Employment type" }, { key: "workOrganization", label: "Organization" },
  ] },
];

export function ProfileEditor({ initial }: { initial: ProfileSnapshot }) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(initial);
  const [draft, setDraft] = useState(initial.content);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProfileField, string>>>({});
  const [conflict, setConflict] = useState(false);
  const dirty = PROFILE_FIELDS.some((field) => draft[field] !== confirmed.content[field]);

  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    const beforeLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (!window.confirm("Leave this page and discard unsaved changes?")) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", beforeLink, true);
    return () => { window.removeEventListener("beforeunload", beforeUnload); document.removeEventListener("click", beforeLink, true); };
  }, [dirty]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !dirty) return;
    const patch: Partial<Record<ProfileField, string>> = {};
    const invalid: Partial<Record<ProfileField, string>> = {};
    for (const field of PROFILE_FIELDS) {
      if (draft[field] === confirmed.content[field]) continue;
      const value = draft[field].trim();
      const validation = validateContentField(field, value);
      if (validation) invalid[field] = validation;
      patch[field] = value;
    }
    setFieldErrors(invalid); setError(""); setStatus(""); setConflict(false);
    if (Object.keys(invalid).length) { setError("Please check the highlighted fields."); return; }
    setPending(true);
    try {
      const response = await fetch("/api/studio/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: confirmed.version, patch }) });
      const result = await response.json();
      if (!response.ok) {
        setConflict(response.status === 409);
        if (result.fields) setFieldErrors(result.fields);
        throw new Error(result.error || "Couldn't save. Your edits are still here.");
      }
      setConfirmed(result); setDraft(result.content);
      setStatus(result.warning || "Saved. Your public profile is up to date.");
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn't reach the server. Your edits are still here."); }
    finally { setPending(false); }
  }

  function cancel() {
    if (dirty && !window.confirm("Discard your unsaved changes?")) return;
    setDraft(confirmed.content); setError(""); setStatus(""); setFieldErrors({}); setConflict(false);
  }

  async function reloadLatest() {
    if (dirty && !window.confirm("Discard your unsaved changes and load the latest saved profile?")) return;
    setPending(true);
    try {
      const response = await fetch("/api/studio/profile", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Couldn't load the latest profile.");
      setConfirmed(result); setDraft(result.content); setError(""); setConflict(false); setFieldErrors({}); setStatus("Latest saved profile loaded.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn't reach the server."); }
    finally { setPending(false); }
  }

  return <form onSubmit={save} aria-busy={pending} className="space-y-8">
    <p className="text-sm text-muted-foreground">{confirmed.updatedAt ? `Last saved: ${confirmed.updatedAt.slice(0, 19).replace("T", " ")} UTC` : "Your current content is ready to save to your profile."}</p>
    {groups.map((group) => <fieldset key={group.title} disabled={pending} className="space-y-5 rounded-2xl border border-border p-5 sm:p-7">
      <legend className="px-2 text-lg font-medium">{group.title}</legend>
      {group.fields.map(({ key, label, hint }) => <div key={key}>
        <label htmlFor={`profile-${key}`} className="mb-2 block text-sm font-medium">{label}</label>
        {key === "bio" ? <textarea id={`profile-${key}`} value={draft[key]} rows={6} maxLength={6000} onChange={(event) => { setDraft({ ...draft, [key]: event.target.value }); setStatus(""); }} aria-invalid={!!fieldErrors[key]} aria-describedby={`profile-${key}-note`} className="w-full rounded-lg border border-border bg-background p-3 text-base outline-none focus:ring-2 focus:ring-ring" />
          : <input id={`profile-${key}`} value={draft[key]} maxLength={500} onChange={(event) => { setDraft({ ...draft, [key]: event.target.value }); setStatus(""); }} aria-invalid={!!fieldErrors[key]} aria-describedby={`profile-${key}-note`} className="w-full rounded-lg border border-border bg-background p-3 text-base outline-none focus:ring-2 focus:ring-ring" />}
        <p id={`profile-${key}-note`} className={`mt-2 text-xs leading-5 ${fieldErrors[key] ? "text-destructive" : "text-muted-foreground"}`}>{fieldErrors[key] || hint}</p>
      </div>)}
    </fieldset>)}
    <div className="sticky bottom-4 z-20 rounded-xl border border-border bg-background/95 p-4 shadow-lg backdrop-blur">
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={!dirty || pending} className="rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground disabled:opacity-50">{pending ? "Working…" : "Save changes"}</button>
        <button type="button" onClick={cancel} disabled={!dirty || pending} className="rounded-lg border border-border px-4 py-2.5 disabled:opacity-50">Cancel</button>
        <span className="text-sm text-muted-foreground">{dirty ? "Unsaved changes" : "No unsaved changes"}</span>
      </div>
      <p role="status" className="mt-2 text-sm">{status}</p>
      <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>
      {conflict && <button type="button" disabled={pending} onClick={reloadLatest} className="mt-3 text-sm underline underline-offset-4">Reload latest profile</button>}
    </div>
  </form>;
}
