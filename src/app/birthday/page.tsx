import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getGiftPlaceholder } from "@/lib/code-routes";
import { GIFT_COOKIE, readGiftPlaceholderToken } from "@/lib/gift-placeholder";
import { GiftArtwork } from "@/components/gift-artwork";

export const metadata: Metadata = { title: "For you", robots: { index: false, follow: false } };

export default async function BirthdayPage() {
  const id = readGiftPlaceholderToken((await cookies()).get(GIFT_COOKIE)?.value);
  if (!id) redirect("/");
  // Revalidate on every server request so deactivation/expiry also revokes access.
  const gift = await getGiftPlaceholder(id).catch(() => null);
  if (!gift) redirect("/");
  return (
    <section aria-label="Gift" className="relative grid min-h-svh place-items-center overflow-hidden px-6 py-24">
      {gift.artwork && <GiftArtwork kind={gift.artwork} />}
    </section>
  );
}
