"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight, Globe2 } from "lucide-react";
import { EditableLinks } from "@/components/editable-links";
import { EditableText } from "@/components/editable-text";
import { useEditMode } from "@/lib/edit-mode";
import { useSectionNav } from "@/lib/section-nav";
import { useMotionSetting } from "@/lib/browser-state";

export function Hero() {
  const { goToId } = useSectionNav();
  const { content, isEditing } = useEditMode();
  const { paused } = useMotionSetting();

  return (
    <section id="home" data-chapter className="chapter studio-hero" onPointerMove={(event) => {
      if (paused || event.pointerType === "touch") return;
      const bounds = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--portrait-x", `${(event.clientX / bounds.width - 0.5) * 14}px`);
      event.currentTarget.style.setProperty("--portrait-y", `${((event.clientY - bounds.top) / bounds.height - 0.5) * 8}px`);
    }} onPointerLeave={(event) => {
      event.currentTarget.style.setProperty("--portrait-x", "0px");
      event.currentTarget.style.setProperty("--portrait-y", "0px");
    }}>
      <div className="chapter-inner studio-inner">
        <p className="studio-intro">A personal corner of the internet <span>— 01</span></p>
        <div className="studio-portrait">
          <Image src="/images/ferciano-portrait.png" alt={`${content.name}, wearing a white shirt and gold tie with his arms crossed`} fill sizes="(max-width: 767px) 105vw, 52vw" preload className="studio-portrait-image" />
        </div>
        <div className="studio-location">
          <Globe2 size={23} strokeWidth={1.2} aria-hidden="true" />
          <span>Based in<br /><b>{content.location}</b></span>
        </div>
        <div className="studio-name-wrap">
          <EditableText field="name" as="h1" className="studio-name" />
        </div>
        <div className="studio-footer">
          <button type="button" className="studio-work-link" onClick={() => goToId("projects")}>
            Explore my work <ArrowUpRight size={17} aria-hidden="true" />
          </button>
          <div className="studio-footer-links">
            {content.resumeUrl && <a href={content.resumeUrl} target="_blank" rel="noreferrer">Resume <ArrowUpRight size={14} aria-hidden="true" /></a>}
            <button type="button" onClick={() => goToId("about")}>A little more about me <ArrowDown size={15} aria-hidden="true" /></button>
          </div>
        </div>
        {isEditing && <div className="studio-edit-panel"><EditableLinks /></div>}
      </div>
    </section>
  );
}
