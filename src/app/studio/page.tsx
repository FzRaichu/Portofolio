import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-access";
import { OwnerSessionControls } from "@/components/owner-session-controls";
import { QuickTransferPanel } from "@/components/quick-transfer-panel";
import { readTransfer } from "@/lib/quick-transfer";

export default async function StudioPage() {
  await requireOwnerPage();
  const transfer = await readTransfer().catch(() => null);
  return (
    <section className="mx-auto flex min-h-svh w-full max-w-5xl flex-col justify-center px-5 py-28 sm:px-8">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground">Owner workspace</p>
      <h1 className="mb-4 text-5xl font-semibold tracking-tight">Studio</h1>
      <p className="mb-8 max-w-lg leading-7 text-muted-foreground">Manage your portfolio from one private workspace.</p>
      <QuickTransferPanel initial={transfer} />
      <Link href="/studio/profile" className="mb-8 block rounded-2xl border border-border p-6 transition-colors hover:bg-muted/30">
        <h2 className="mb-2 text-xl font-medium">Profile &amp; About <span aria-hidden="true">↗</span></h2>
        <p className="text-sm leading-6 text-muted-foreground">Edit your name, biography, location, education and current work.</p>
      </Link>
      <div className="mb-8 rounded-2xl border border-border p-6">
        <h2 className="mb-2 font-medium">Session access</h2>
        <p className="mb-5 text-sm leading-6 text-muted-foreground">Your session lasts up to 24 hours and ends after 30 minutes without activity.</p>
        <OwnerSessionControls />
      </div>
      <Link href="/" className="w-fit text-sm text-muted-foreground underline underline-offset-4">View portfolio</Link>
    </section>
  );
}
