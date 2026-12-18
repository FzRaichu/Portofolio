import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-access";
import { CodeEditor } from "@/components/code-editor";
import { codeReadTime } from "@/lib/studio-codes";
export default async function NewCodePage() {
  await requireOwnerPage();
  return <section className="mx-auto w-full max-w-2xl px-5 py-24 sm:px-8">
    <Link href="/studio/codes" className="text-sm underline underline-offset-4">← Access codes</Link>
    <h1 className="mt-6 mb-3 text-3xl font-semibold">New hyperlink code</h1>
    <p className="mb-8 text-sm text-muted-foreground">Choose a code and a complete HTTPS destination. New codes start inactive.</p>
    <CodeEditor initial={null} now={codeReadTime()} />
  </section>;
}
