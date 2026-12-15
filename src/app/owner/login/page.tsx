import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { hasOwnerSession } from "@/lib/owner-access";
import { OwnerLoginForm } from "@/components/owner-login-form";
import { hasOwnerEntry } from "@/lib/owner-entry";

export const metadata: Metadata = { title: "Owner login", robots: { index: false, follow: false } };

export default async function OwnerLoginPage() {
  if (await hasOwnerSession()) redirect("/studio");
  if (!(await hasOwnerEntry())) redirect("/?access=code");
  return (
    <section className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-6 py-28">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground">Private workspace</p>
      <h1 className="mb-3 text-4xl font-semibold tracking-tight">Welcome back.</h1>
      <p className="mb-9 text-sm leading-6 text-muted-foreground">Enter your owner password to continue to Studio.</p>
      <OwnerLoginForm />
      <Link href="/" className="mt-8 text-center text-sm text-muted-foreground underline underline-offset-4">Back to portfolio</Link>
    </section>
  );
}
