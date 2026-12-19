"use client";

import { ArrowUpRight, TerminalSquare } from "lucide-react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Terminal } from "@/components/terminal";
import { useEditMode } from "@/lib/edit-mode";
import { useSectionNav } from "@/lib/section-nav";
import { defaultSiteContent } from "@/lib/site-content";
import { funFacts, nowPlaying } from "@/lib/data";

const ABOUT_PRINCIPLES = "Enjoy the moment. Think before you act.\n\nWhatever you do, make it useful. Keep your mind sharp. Mind your health.";

export function About() {
  const { content } = useEditMode();
  const { goToId } = useSectionNav();
  const customBio = content.bio !== defaultSiteContent.bio ? content.bio : null;

  return (
    <section id="about" data-chapter className="chapter about-chapter">
      <div className="chapter-inner about-editorial">
        <div className="about-section-label">
          <p className="micro-label">02 / ABOUT</p>
        </div>

        <div className="about-editorial-grid">
          <ScrollReveal className="about-heading-block">
            <h2 className="section-title about-headline">
              Balance<br />
              <span className="text-dim">Smart Work</span><br />
              with Hard Work.
            </h2>
            <div className="about-heading-note" aria-hidden="true">
              <span /> MY PRINCIPLE SINCE HIGH SCHOOL.
            </div>
            <div className="about-principles">
              {ABOUT_PRINCIPLES.split(/\n\s*\n/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </ScrollReveal>

          <div className="about-copy about-story">
            <ScrollReveal delay={0.08}>
              <p className="about-story-label">{content.name}</p>
              <div className="about-current">
                {content.studyTitle && <div className="about-current-item">
                  <p className="micro-label">Currently studying</p>
                  <h3>{content.studyTitle}</h3>
                  {content.studyMajor && <p className="about-current-detail">Majoring in <span>{content.studyMajor}</span></p>}
                </div>}
                {content.workTitle && <div className="about-current-item" data-landing-anchor>
                  <p className="micro-label">Currently working</p>
                  <h3>{content.workTitle}</h3>
                  {(content.workType || content.workOrganization) && <p className="about-current-detail">{content.workType}{content.workType && content.workOrganization && <> <span aria-hidden="true">/</span> </>}<span>{content.workOrganization}</span></p>}
                </div>}
              </div>
              {customBio && <div className="about-bio">{customBio.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>}
              <dl className="about-facts">
                <div><dt>BASED IN</dt><dd>{content.location}</dd></div>
                {content.education && <div><dt>EDUCATION</dt><dd>{content.education}</dd></div>}
              </dl>
              <div className="about-personal-note">
                <p>I&apos;m into sports—mainly badminton, running, and the gym.</p>
                <p>I also enjoy problem-solving, puzzles like Rubik&apos;s Cube, and card games.</p>
              </div>
              <div className="about-links">
                <button type="button" onClick={() => goToId("contact")} className="about-contact-link">
                  Feel free to interact with me <ArrowUpRight size={15} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => goToId("projects")} className="about-project-link">
                  See what I&apos;ve built <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </ScrollReveal>
          </div>
        </div>

        <ScrollReveal className="about-curious" delay={0.12}>
          <details data-terminal className="terminal-disclosure" id="fun">
            <summary>
              <TerminalSquare size={17} aria-hidden="true" />
              <span className="about-curious-label">For the curious<span>A small terminal. A little more to explore.</span></span>
              <span className="disclosure-plus" aria-hidden="true">+</span>
            </summary>
            <div className="terminal-content">
              <p className="section-note">Make yourself at home. Type <code>help</code> to get started.</p>
              <Terminal />
              <div className="fun-facts">
                {funFacts.map((fact) => <p key={fact}>{fact}</p>)}
                {nowPlaying.song && <p>On repeat: {nowPlaying.song} — {nowPlaying.artist}</p>}
              </div>
            </div>
          </details>
        </ScrollReveal>
      </div>
    </section>
  );
}
