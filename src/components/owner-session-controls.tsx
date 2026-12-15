"use client";

import { useState } from "react";

export function OwnerSessionControls() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout(all: boolean) {
    if (pending || (all && !window.confirm("Sign out all owner sessions, including this one?"))) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch(all ? "/api/auth/revoke-all" : "/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Couldn't sign out. Please try again.");
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- discard private client state after server-side revocation
      window.location.assign("/?access=code");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn't reach the server.");
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} onClick={() => logout(false)} className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50">Sign out</button>
        <button disabled={pending} onClick={() => logout(true)} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground disabled:opacity-50">Sign out all sessions</button>
      </div>
      <p role="alert" className="text-sm text-destructive">{error}</p>
    </div>
  );
}
