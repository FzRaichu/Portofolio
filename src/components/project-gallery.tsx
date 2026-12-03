"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { ProjectThumbnail } from "@/components/project-thumbnail";
import { ProjectDialog } from "@/components/project-dialog";
import { useMotionSetting, usePageVisible } from "@/lib/browser-state";
import type { Project } from "@/lib/data";

function paintSlideAngles(container: HTMLDivElement) {
  const center = container.scrollLeft + container.clientWidth / 2;
  const slides = Array.from(container.children) as HTMLElement[];
  const step = slides.length > 1
    ? slides[1].offsetLeft - slides[0].offsetLeft
    : container.clientWidth;

  for (const slide of slides) {
    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    const distance = Math.max(-1, Math.min(1, (slideCenter - center) / step));
    const depth = Math.abs(distance);
    slide.style.setProperty("--gallery-drop", `${(54 * depth).toFixed(1)}px`);
    slide.style.setProperty("--gallery-roll", `${(1.5 * distance).toFixed(2)}deg`);
    slide.style.setProperty("--gallery-yaw", `${(-2 * distance).toFixed(2)}deg`);
    slide.style.setProperty("--gallery-scale", (1 - 0.22 * depth).toFixed(3));
    slide.style.setProperty("--gallery-opacity", (1 - 0.38 * depth).toFixed(3));
  }
}

export function ProjectGallery({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const activeRef = useRef(0);
  const physicalRef = useRef(1);
  const drag = useRef({ start: 0, left: 0, down: false, moved: false });
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [playback, setPlayback] = useState<"auto" | "browsing" | "paused">("auto");
  const manuallyPaused = playback !== "auto";
  function browseProjects() {
    setPlayback((current) => current === "auto" ? "browsing" : current);
  }
  const { paused } = useMotionSetting();
  const pageVisible = usePageVisible();
  const playPreview = visible && pageVisible && !paused && !open && !dragging && playback !== "paused";
  const looping = projects.length > 1;
  const autoplay = looping && visible && pageVisible && !paused && !hovered && !dragging && !manuallyPaused && !open;
  const slides = looping
    ? [
        { project: projects[projects.length - 1], index: projects.length - 1, clone: true },
        ...projects.map((project, index) => ({ project, index, clone: false })),
        { project: projects[0], index: 0, clone: true },
      ]
    : projects.map((project, index) => ({ project, index, clone: false }));

  const scrollToPhysical = useCallback((next: number, instant = false) => {
    const container = track.current;
    const slide = container?.children[next] as HTMLElement | undefined;
    if (!container || !slide) return;
    physicalRef.current = next;
    container.scrollTo({
      left: slide.offsetLeft - (container.clientWidth - slide.offsetWidth) / 2,
      behavior: paused || instant ? "instant" : "smooth",
    });
  }, [paused]);

  const goTo = useCallback((index: number, instant = false) => {
    if (!projects.length) return;
    const next = (index + projects.length) % projects.length;
    activeRef.current = next;
    setActive(next);
    const target = looping && index < 0
      ? 0
      : looping && index >= projects.length
        ? projects.length + 1
        : next + (looping ? 1 : 0);
    scrollToPhysical(target, instant);
  }, [looping, projects.length, scrollToPhysical]);

  useEffect(() => {
    const container = track.current;
    if (!container) return;
    scrollToPhysical(looping ? activeRef.current + 1 : activeRef.current, true);
    // Keep the current thumbnail centered across orientation/viewport changes.
    const observer = new ResizeObserver(() => {
      const slide = container.children[physicalRef.current] as
        HTMLElement | undefined;
      if (slide) {
        container.scrollTo({
          left:
            slide.offsetLeft - (container.clientWidth - slide.offsetWidth) / 2,
          behavior: "instant",
        });
        paintSlideAngles(container);
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [looping, scrollToPhysical]);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const container = track.current;
    if (!container) return;
    let frame = 0;
    let previous = 0;
    const move = (now: number) => {
      if (previous) {
        const first = container.children[1] as HTMLElement;
        const clone = container.children[projects.length + 1] as HTMLElement;
        const firstCenter = first.offsetLeft - (container.clientWidth - first.offsetWidth) / 2;
        const cloneCenter = clone.offsetLeft - (container.clientWidth - clone.offsetWidth) / 2;
        const step = clone.offsetLeft - (container.children[projects.length] as HTMLElement).offsetLeft;
        const seam = cloneCenter - step / 2;
        let next = container.scrollLeft + Math.min(now - previous, 64) * 0.12;
        if (next >= seam) next -= cloneCenter - firstCenter;
        container.scrollLeft = next;
      }
      previous = now;
      frame = window.requestAnimationFrame(move);
    };
    frame = window.requestAnimationFrame(move);
    return () => window.cancelAnimationFrame(frame);
  }, [autoplay, projects.length]);

  function readPosition() {
    const container = track.current;
    if (!container) return;
    const center = container.scrollLeft + container.clientWidth / 2;
    let nearest = 0;
    let distance = Infinity;
    Array.from(container.children).forEach((child, index) => {
      const slide = child as HTMLElement;
      const next = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center);
      if (next < distance) {
        nearest = index;
        distance = next;
      }
    });
    physicalRef.current = nearest;
    paintSlideAngles(container);
    const logical = looping
      ? (nearest - 1 + projects.length) % projects.length
      : nearest;
    activeRef.current = logical;
    setActive(logical);
  }

  function finishScroll() {
    if (!looping) return;
    const container = track.current;
    if (!container) return;
    const first = container.children[1] as HTMLElement;
    const clone = container.children[projects.length + 1] as HTMLElement;
    const span = clone.offsetLeft - first.offsetLeft;
    if (physicalRef.current === 0) container.scrollLeft += span;
    if (physicalRef.current === projects.length + 1) container.scrollLeft -= span;
  }

  return (
    <div
      className="project-gallery"
      role="region"
      aria-roledescription="carousel"
      aria-label="Project gallery"
      onKeyDown={(event) => {
        const index =
          event.key === "ArrowRight"
            ? active + 1
            : event.key === "ArrowLeft"
              ? active - 1
              : event.key === "Home"
                ? 0
                : event.key === "End"
                  ? projects.length - 1
                  : null;
        if (index === null) return;
        event.preventDefault();
        browseProjects();
        goTo(index);
        if (index >= 0 && index < projects.length) {
          (
            track.current?.children[index + (looping ? 1 : 0)]?.querySelector(
              ".gallery-card",
            ) as HTMLElement | null
          )?.focus({ preventScroll: true });
        }
      }}
    >
      <div className="gallery-topline">
        <span className="micro-label">THE PROJECT ARCHIVE</span>
      </div>
      <div
        className="gallery-track"
        ref={track}
        data-autoplay={autoplay}
        onScroll={readPosition}
        onScrollEnd={finishScroll}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(false);
          if (!drag.current.moved) drag.current.down = false;
        }}
        onPointerDown={(event) => {
          setDragging(true);
          drag.current.down = false;
          drag.current.moved = false;
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          drag.current = {
            start: event.clientX,
            left: event.currentTarget.scrollLeft,
            down: true,
            moved: false,
          };
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state.down) return;
          const delta = event.clientX - state.start;
          if (Math.abs(delta) > 6 && !state.moved) {
            state.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.dataset.dragging = "true";
          }
          if (state.moved) {
            event.preventDefault();
            event.currentTarget.scrollLeft = state.left - delta;
          }
        }}
        onPointerUp={(event) => {
          setDragging(false);
          drag.current.down = false;
          delete event.currentTarget.dataset.dragging;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={(event) => {
          setDragging(false);
          drag.current.down = false;
          delete event.currentTarget.dataset.dragging;
        }}
        onClickCapture={(event) => {
          if (drag.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            drag.current.moved = false;
          } else if ((event.target as HTMLElement).closest(".gallery-card")) {
            browseProjects();
          }
        }}
      >
        {slides.map(({ project, index, clone }, slideIndex) => (
          <div
            key={clone ? `${project.slug}-clone-${slideIndex}` : project.slug}
            className="gallery-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${projects.length}: ${project.title}`}
            aria-hidden={clone}
            inert={clone}
          >
            {(() => {
              const content = (
                <>
                  <div className="gallery-image">
                    {project.motionPreview ? (
                      <div className="project-thumbnail">
                        <Image
                          src={playPreview && index === active && !clone ? project.motionPreview.animation : project.motionPreview.poster}
                          alt={project.motionPreview.alt}
                          width={720}
                          height={450}
                          draggable={false}
                          unoptimized
                        />
                      </div>
                    ) : <ProjectThumbnail project={project} />}
                    <span className="gallery-image-label">
                      {project.thumbnail?.label ?? (project.sample ? "SAMPLE PREVIEW" : "SELECTED WORK")}
                    </span>
                    <span className="gallery-expand">
                      <ArrowUpRight size={20} />
                      <span>
                        {project.githubDestination === "profile"
                          ? "Explore GitHub"
                          : project.openGithubOnClick
                            ? "Open GitHub"
                            : "Explore project"}
                      </span>
                    </span>
                  </div>
                  <div className="gallery-caption">
                    <span className="gallery-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{project.title}</h3>
                      <div className="gallery-languages" aria-label="Languages used">
                        {project.languages.map((language) => (
                          <span key={language}>{language}</span>
                        ))}
                      </div>
                    </div>
                    <ArrowUpRight size={22} />
                  </div>
                </>
              );
              return project.openGithubOnClick && project.github ? (
                <a
                  className="gallery-card"
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    project.githubDestination === "profile"
                      ? "Explore Ferciano's GitHub repositories (new tab)"
                      : `Open ${project.title} repository on GitHub (new tab)`
                  }
                  onFocus={() => goTo(index)}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  className="gallery-card"
                  aria-label={`View ${project.title}`}
                  aria-haspopup="dialog"
                  onFocus={() => goTo(index)}
                  onClick={(event) => {
                    opener.current = event.currentTarget;
                    setSelected(index);
                    setOpen(true);
                  }}
                >
                  {content}
                </button>
              );
            })()}
          </div>
        ))}
      </div>
      <div className="gallery-controls">
        <button
          type="button"
          className="gallery-arrow"
          aria-label="Previous project"
          disabled={!looping}
          onClick={() => {
            browseProjects();
            goTo(active - 1);
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <div
          className="gallery-position"
          role="status"
          aria-live={autoplay ? "off" : "polite"}
          aria-atomic="true"
        >
          <span>{String(active + 1).padStart(2, "0")}</span>
          <span className="gallery-progress">
            <span
              style={{ width: `${((active + 1) / projects.length) * 100}%` }}
            />
          </span>
          <span>{String(projects.length).padStart(2, "0")}</span>
          <span className="sr-only">{projects[active]?.title}</span>
        </div>
        <button
          type="button"
          className="gallery-arrow"
          aria-label="Next project"
          disabled={!looping}
          onClick={() => {
            browseProjects();
            goTo(active + 1);
          }}
        >
          <ArrowRight size={20} />
        </button>
        <button
          type="button"
          className="gallery-play-toggle"
          aria-label={manuallyPaused ? "Play project carousel" : "Pause project carousel"}
          aria-pressed={manuallyPaused}
          disabled={paused || !looping}
          onClick={() => setPlayback((current) => current === "auto" ? "paused" : "auto")}
        >
          {manuallyPaused ? <Play size={14} /> : <Pause size={14} />}
          <span>{manuallyPaused ? "Play" : "Pause"}</span>
        </button>
      </div>
      <ProjectDialog
        project={projects[selected]}
        open={open}
        onOpenChange={setOpen}
        finalFocus={opener}
        index={selected}
        total={projects.length}
        onNavigate={(index) => setSelected(index)}
      />
    </div>
  );
}
