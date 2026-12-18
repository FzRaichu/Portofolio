import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerPage } from "@/lib/owner-access";
import { readCode, CodeError, codeReadTime } from "@/lib/studio-codes";
import { CodeEditor } from "@/components/code-editor";
export default async function CodePage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwnerPage();
  const { id } = await params;
  let code;
  try { code = await readCode(id); }
  catch (error) {
    if (error instanceof CodeError && [400, 404].includes(error.status)) notFound();
    return <section className="mx-auto max-w-2xl px-5 py-24"><Link href="/studio/codes" className="underline">← Access codes</Link><h1 className="my-6 text-3xl">Code unavailable</h1><p role="alert">Couldn’t load this code. Your saved data has not been replaced.</p><a href={`/studio/codes/${id}`} className="mt-5 inline-block underline">Try again</a></section>;
  }
  return <section className="mx-auto w-full max-w-2xl px-5 py-24 sm:px-8">
    <Link href="/studio/codes" className="text-sm underline underline-offset-4">← Access codes</Link>
    <h1 className="mt-6 mb-3 break-all text-3xl font-semibold">{code.code}</h1>
    <p className="mb-8 text-sm text-muted-foreground">{code.type === "hyperlink" ? "Changes take effect on the next code lookup. Previously shared destination URLs remain accessible." : code.type === "owner" ? "Owner sign-in is protected. FER only opens the password step; it does not create an owner session." : "Gift management is deferred until recipient/PIN protection and the gift experience are designed."}</p>
    <CodeEditor initial={code} now={codeReadTime()} />
  </section>;
}
