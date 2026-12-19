import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { CodeDialogArrival } from "@/components/code-dialog-arrival";
import { CODE_DIALOG_COOKIE } from "@/lib/code-dialog";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";
import { SectionScroller } from "@/components/section-scroller";
import type { SectionId } from "@/lib/section-nav";

const SECTIONS: { id: SectionId; node: ReactNode }[] = [
  { id: "home", node: <Hero /> },
  { id: "about", node: <About /> },
  { id: "skills", node: <Skills /> },
  { id: "projects", node: <Projects /> },
  { id: "contact", node: <Contact /> },
];

export default async function Home() {
  const marker = (await cookies()).get(CODE_DIALOG_COOKIE)?.value;
  return <><CodeDialogArrival marker={marker} /><SectionScroller sections={SECTIONS} /></>;
}
