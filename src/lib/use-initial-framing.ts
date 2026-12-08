"use client";

import { useEffect, useRef } from "react";
import { CODE_SCREEN_SEEN_KEY, useSessionValue } from "@/lib/browser-state";

// Frame the Home/About crossover once, after the entrance dialog releases scroll.
export function useInitialFraming(navigating: boolean) {
  const [seen] = useSessionValue(CODE_SCREEN_SEEN_KEY);
  const settled = useRef(false);

  useEffect(() => {
    if (settled.current) return;
    const navigation = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (
      navigating ||
      window.location.hash ||
      (navigation && navigation.type !== "navigate") ||
      window.scrollY > 0
    ) {
      settled.current = true;
      return;
    }
    if (seen !== "1") return;

    let cancelled = false;
    let frame = 0;
    let fontsReady = false;
    const cancel = () => {
      cancelled = true;
      settled.current = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    const place = () => {
      if (cancelled || settled.current || document.querySelector(".code-screen"))
        return;
      const anchor = document.querySelector<HTMLElement>("[data-landing-anchor]");
      if (!anchor) return;
      // Layout offsets exclude the chapter and reveal animation transforms.
      let bottom = anchor.offsetHeight;
      let node: HTMLElement | null = anchor;
      while (node) {
        bottom += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      const footer = document.querySelector<HTMLElement>(".journey-status");
      const clearance = (footer?.offsetHeight ?? 48) + 24;
      window.scrollTo({
        top: Math.max(0, bottom - window.innerHeight + clearance),
        behavior: "instant",
      });
      settled.current = true;
      observer.disconnect();
    };
    const schedule = () => {
      if (!fontsReady || cancelled || document.querySelector(".code-screen"))
        return;
      cancelAnimationFrame(frame);
      // Let the dialog unmount and release its scroll lock before positioning.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(place);
      });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    void document.fonts.ready.then(() => {
      fontsReady = true;
      schedule();
    });
    const events = ["wheel", "touchstart", "pointerdown", "keydown", "hashchange", "popstate"] as const;
    events.forEach((event) => window.addEventListener(event, cancel, { passive: true }));
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      events.forEach((event) => window.removeEventListener(event, cancel));
    };
  }, [seen, navigating]);
}
