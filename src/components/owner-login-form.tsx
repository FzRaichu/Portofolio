"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";

export function OwnerLoginForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    // Start inside the login form so one native Tab reaches the password field.
    formRef.current?.focus({ preventScroll: true });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const password = String(new FormData(form).get("password") || "");
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Couldn't sign in. Please try again.");
      form.reset();
      // Clear any public layout/client state before entering the protected workspace.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- discard pre-login client state after setting the session cookie
      window.location.assign("/studio");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn't reach the server. Please try again.");
      setPending(false);
    }
  }

  return (
    <form ref={formRef} tabIndex={-1} aria-label="Owner sign in" onSubmit={submit} className="space-y-5 outline-none" aria-busy={pending}>
      <label htmlFor="owner-password" className="block text-sm font-medium">Owner password</label>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 focus-within:ring-2 focus-within:ring-ring">
        <LockKeyhole size={18} className="shrink-0 text-muted-foreground" aria-hidden="true" />
        <input id="owner-password" name="password" type="password" autoComplete="current-password" required maxLength={256}
          disabled={pending} aria-describedby="owner-login-error" className="min-w-0 flex-1 bg-transparent py-4 outline-none" />
      </div>
      <p id="owner-login-error" role="alert" className="min-h-5 text-sm text-destructive">{error}</p>
      <button type="submit" disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-medium text-primary-foreground disabled:opacity-60">
        {pending ? "Signing in…" : "Enter Studio"}<ArrowRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
