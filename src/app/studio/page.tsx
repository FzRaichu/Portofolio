import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-access";
import { OwnerSessionControls } from "@/components/owner-session-controls";

export default async function StudioPage() {
  await requireOwnerPage();
  return (
    <section className="mx-auto flex min-h-svh w-full max-w-3xl flex-col justify-center px-6 py-28">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground">Owner workspace</p>
      <h1 className="mb-4 text-5xl font-semibold tracking-tight">Studio</h1>
      <p className="mb-8 max-w-lg leading-7 text-muted-foreground">You are signed in. Your editing workspace is next; profile, skills, projects and gift editors will appear here as they are ready.</p>
      <div className="mb-8 rounded-2xl border border-border p-6">
        <h2 className="mb-2 font-medium">Session access</h2>
        <p className="mb-5 text-sm leading-6 text-muted-foreground">Your session lasts up to 24 hours and ends after 30 minutes without activity.</p>
        <OwnerSessionControls />
      </div>
      <Link href="/" className="w-fit text-sm text-muted-foreground underline underline-offset-4">View portfolio</Link>
    </section>
  );
}
