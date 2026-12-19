import type { Metadata } from "next";
import { requireOwnerPage } from "@/lib/owner-access";

export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await requireOwnerPage();
  return children;
}
