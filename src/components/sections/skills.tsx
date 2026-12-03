"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Pin } from "lucide-react";
import { useMotionSetting } from "@/lib/browser-state";
import { skillScenes, type SkillScene } from "@/lib/skill-scenes";

const ease = [0.22, 1, 0.36, 1] as const;

function SceneArtwork({ scene }: { scene: SkillScene }) {
  return (
    <div className={`skill-art skill-art--${scene.id}`} aria-hidden="true">
      <div className="skill-art-halo" /><div className="skill-art-grid" />
      {scene.id === "hard" ? (
        <div className="skill-system">
          <div className="skill-system-plane plane-back"><span>01 / LOGIC</span></div>
          <div className="skill-system-plane plane-middle"><span>02 / STRUCTURE</span></div>
          <div className="skill-system-plane plane-front"><b>&lt;/&gt;</b><span>03 / BUILD</span></div>
          <span className="skill-coordinate coord-top">x: idea</span><span className="skill-coordinate coord-bottom">y: possibility</span>
        </div>
      ) : scene.id === "soft" ? (
        <div className="skill-network">
          <svg viewBox="0 0 400 400" fill="none">
            <path className="network-path" d="M200 64 336 290 64 290Z" />
            <path className="network-thread" d="M200 64 200 212 336 290M200 212 64 290" />
            <circle className="network-ring" cx="200" cy="212" r="138" />
          </svg>
          <span className="network-node node-one">LISTEN</span><span className="network-node node-two">CONNECT</span><span className="network-node node-three">SOLVE</span>
          <span className="network-core">✳</span>
        </div>
      ) : (
        <div className="skill-orbits">
          <span className="skill-orbit orbit-one"><i /></span><span className="skill-orbit orbit-two"><i /></span><span className="skill-orbit orbit-three"><i /></span>
          <span className="orbit-core">✳</span>
          <span className="orbit-word word-one">MOVE</span><span className="orbit-word word-two">PLAY</span><span className="orbit-word word-three">EXPLORE</span>
        </div>
      )}
      <p className="skill-art-caption"><span />{scene.artLabel}</p>
    </div>
  );
}

export function Skills() {
  const { paused } = useMotionSetting();
  const [active, setActive] = useState<SkillScene | null>(null);
  const [locked, setLocked] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const overviewButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const mapButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const lastScene = useRef(0);
  const suppressPreview = useRef(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancelPreview() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  }

  useEffect(() => () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
  }, []);

  function preview(scene: SkillScene, pointerType: string) {
    if (pointerType !== "mouse" || locked || suppressPreview.current) return;
    cancelPreview();
    hoverTimer.current = setTimeout(() => {
      lastScene.current = skillScenes.indexOf(scene);
      setActive(scene);
    }, 250);
  }

  function open(scene: SkillScene, moveFocus = false) {
    cancelPreview();
    lastScene.current = skillScenes.indexOf(scene);
    setActive(scene);
    setLocked(true);
    if (moveFocus) requestAnimationFrame(() => mapButtons.current[lastScene.current]?.focus({ preventScroll: true }));
  }

  function close(restoreFocus = false) {
    // A disappearing scene can leave the pointer over a trigger; don't reopen on Esc.
    suppressPreview.current = true;
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    dismissTimer.current = setTimeout(() => { suppressPreview.current = false; }, 800);
    cancelPreview(); setActive(null); setLocked(false);
    if (restoreFocus) requestAnimationFrame(() => overviewButtons.current[lastScene.current]?.focus({ preventScroll: true }));
  }

  function magnet(event: PointerEvent<HTMLButtonElement>) {
    if (paused || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--magnet-x", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 14}px`);
    event.currentTarget.style.setProperty("--magnet-y", `${((event.clientY - bounds.top) / bounds.height - 0.5) * 10}px`);
  }

  function resetMagnet(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.style.setProperty("--magnet-x", "0px");
    event.currentTarget.style.setProperty("--magnet-y", "0px"); cancelPreview();
  }

  return (
    <section id="skills" data-chapter className="chapter skills-chapter">
      <div className="chapter-inner skills-studio">
        <div className="skills-stage" data-open={!!active} data-paused={paused}
          onPointerLeave={() => { cancelPreview(); if (!locked) setActive(null); }}
          onKeyDown={(event) => { if (event.key === "Escape" && active) { event.stopPropagation(); close(true); } }}>
          <header className="skills-stage-header">
            <p className="micro-label">03 / SKILLS & BEYOND</p><p className="skills-stage-note">Three sides. One mindset.</p>
          </header>
          <div className="skills-overview" aria-hidden={!!active} inert={!!active}>
            <h2 className="sr-only">Hard Skills, Soft Skills, and Others</h2>
            <p className="skills-overview-intro">There&apos;s more beneath the surface.</p>
            <div className="skills-category-list">
              {skillScenes.map((scene, index) => (
                <button key={scene.id} type="button" className="skills-category"
                  ref={(node) => { overviewButtons.current[index] = node; }}
                  onPointerEnter={(event) => preview(scene, event.pointerType)} onPointerMove={magnet} onPointerLeave={resetMagnet}
                  onClick={() => open(scene, true)} aria-controls="skills-detail">
                  <span className="skills-category-index">/{scene.number}</span>
                  <span className="skills-category-title"><span>{scene.title}</span><span aria-hidden="true">{scene.title}</span></span>
                  <span className="skills-category-subtitle">{scene.subtitle}</span><ArrowUpRight className="skills-category-arrow" strokeWidth={1} aria-hidden="true" />
                </button>
              ))}
            </div>
            <p className="skills-overview-cue"><span /><span className="skills-pointer-cue">Hover to explore. Click to stay.</span><span className="skills-touch-cue">Tap a category to explore.</span></p>
          </div>
          <div id="skills-detail">
          <AnimatePresence initial={false}>
            {active && (
              <motion.article key={active.id} className={`skills-detail skills-detail--${active.id}`} aria-label={active.title}
                initial={paused ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)", y: 20 }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)", y: 0 }}
                exit={paused ? { opacity: 0 } : { opacity: 0, y: -16 }} transition={{ duration: paused ? 0 : 0.65, ease }}>
                <div className="skills-detail-copy">
                  <p className="skills-detail-eyebrow">/{active.number} — {active.eyebrow}</p>
                  <h3>{active.words.map((word, index) => <span className="skills-word-mask" key={word}><span style={{ "--word-order": index } as CSSProperties}>{word}</span></span>)}</h3>
                  <p className="skills-detail-description">{active.description}</p>
                  <div className="skills-detail-tags">{active.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  <div className="skills-detail-context"><p>{active.contextLabel}</p><p>{active.context}</p></div>
                </div>
                <SceneArtwork scene={active} />
              </motion.article>
            )}
          </AnimatePresence>
          </div>
          <footer className="skills-stage-footer">
            <div className="skills-scene-status" aria-live="polite">
              {active ? <><span>{active.number} / 03</span><span>{locked ? <><Pin size={11} aria-hidden="true" /> Scene pinned</> : "Preview / click a category to pin"}</span></> : <><span>01 — 03</span><span>Choose a side to explore</span></>}
            </div>
            <nav className="skills-minimap" aria-label="Skill scenes">
              {skillScenes.map((scene, index) => (
                <button key={scene.id} type="button" aria-label={`Explore ${scene.title}`} aria-pressed={active?.id === scene.id}
                  ref={(node) => { mapButtons.current[index] = node; }} aria-controls="skills-detail"
                  onPointerEnter={(event) => preview(scene, event.pointerType)} onPointerMove={magnet} onPointerLeave={resetMagnet}
                  onFocus={() => { if (active) open(scene); }} onClick={() => open(scene)}>
                  <span className={`skills-map-symbol map-symbol--${scene.id}`} aria-hidden="true"><i /><i /><i /></span>
                  <span>{scene.title}</span><small>{scene.number}</small>
                </button>
              ))}
            </nav>
            {active && <button className="skills-back" type="button" onClick={() => close(true)}><ArrowLeft size={14} aria-hidden="true" />Back<span>ESC</span></button>}
          </footer>
        </div>
      </div>
    </section>
  );
}
