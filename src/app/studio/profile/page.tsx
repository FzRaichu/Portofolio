import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-access";
import { readProfile } from "@/lib/profile-store";
import { ProfileEditor } from "@/components/profile-editor";

export default async function ProfilePage() {
  await requireOwnerPage();
  let profile;
  try { profile = await readProfile(true); }
  catch {
    return <section className="mx-auto max-w-3xl px-6 py-28"><h1 className="mb-4 text-3xl">Profile &amp; About</h1><p role="alert" className="mb-6 text-destructive">Profile storage is unavailable. Please try again.</p><a href="/studio/profile" className="underline">Try again</a></section>;
  }
  return <section className="mx-auto w-full max-w-3xl px-6 py-28">
    <Link href="/studio" className="text-sm text-muted-foreground underline underline-offset-4">← Studio</Link>
    <h1 className="mt-6 mb-3 text-4xl font-semibold tracking-tight">Profile &amp; About</h1>
    <p className="mb-8 leading-6 text-muted-foreground">Update your public profile. Changes appear on your portfolio after you save.</p>
    <ProfileEditor initial={profile} />
  </section>;
}
