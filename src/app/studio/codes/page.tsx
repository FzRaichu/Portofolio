import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-access";
import { listCodes, codeReadTime } from "@/lib/studio-codes";
import { CodesList } from "@/components/codes-list";

export default async function CodesPage() {
  await requireOwnerPage();
  let codes;
  try { codes = await listCodes(); } catch { /* The list shows an explicit retry state. */ }
  return <section className="mx-auto w-full max-w-5xl px-5 py-24 sm:px-8">
    <Link href="/studio" className="text-sm text-muted-foreground underline underline-offset-4">← Studio</Link>
    <h1 className="mt-6 mb-3 text-4xl font-semibold tracking-tight">Access codes</h1>
    <p className="mb-8 text-muted-foreground">Manage HTTPS hyperlinks. Owner and existing gift routes are read-only.</p>
    <CodesList initial={codes ?? null} now={codeReadTime()} />
  </section>;
}
