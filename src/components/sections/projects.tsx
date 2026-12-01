"use client";
import { ProjectGallery } from "@/components/project-gallery";
import { ScrollReveal } from "@/components/scroll-reveal";
import { projects } from "@/lib/data";
export function Projects() {
  return (
    <section id="projects" data-chapter className="chapter projects-chapter">
      <div className="chapter-inner">
        <ScrollReveal className="projects-heading">
          <div>
            <p className="eyebrow">04 / SELECTED WORK</p>
            <h2 className="section-title">
              My projects<span className="text-dim">, so far.</span>
            </h2>
          </div>
          <p className="section-intro">
            A few things I&apos;ve built across mobile, desktop, and data.
            Open a project for its code, or follow the final card into the
            rest of my GitHub.
          </p>
        </ScrollReveal>
        <ProjectGallery projects={projects} />
      </div>
    </section>
  );
}
