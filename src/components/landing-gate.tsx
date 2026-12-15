"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { submitCode } from "@/app/actions/code";
import { usePathname } from "next/navigation";
import { clearCodeDialogRequest, getCodeDialogRequest, getServerCodeDialogRequest, subscribeCodeDialog } from "@/lib/code-dialog";
import { ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CODE_SCREEN_SEEN_KEY, useHydrated, useMotionSetting, usePageVisible, useSessionValue } from "@/lib/browser-state";

export const ACCESS_EVENT = "portfolio:open-access";

function CodeAtmosphere({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = usePageVisible();

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx || !active || !visible) return;

    let width = 1;
    let height = 1;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let lastMove = -Infinity;
    let tracking = false;
    let strength = 0;
    const pointer = { x: 0, y: 0 };
    const head = { x: 0, y: 0 };
    const tail = Array.from({ length: 34 }, () => ({ x: 0, y: 0 }));
    const sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    const dust = Array.from({ length: 76 }, (_, i) => ({
      x: ((i * 0.61803398875) % 1),
      y: ((i * 0.754877666) % 1),
      phase: i * 2.39996,
      depth: 0.3 + (i % 7) / 10,
    }));

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tracking = false;
      strength = 0;
      sparks.length = 0;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = host.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      if (!tracking) {
        head.x = pointer.x;
        head.y = pointer.y;
        tail.forEach((point) => { point.x = pointer.x; point.y = pointer.y; });
      }
      tracking = true;
      lastMove = performance.now();
    };
    const leave = () => { lastMove = -Infinity; };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);

    const draw = (now: number) => {
      const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 1 / 60;
      previous = now;
      time += dt;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      const moving = now - lastMove < 180;
      strength += ((moving ? 1 : 0) - strength) * (1 - Math.exp(-dt * 5));
      const parallaxX = tracking ? (head.x / width - 0.5) * 24 : 0;
      const parallaxY = tracking ? (head.y / height - 0.5) * 24 : 0;

      // Slowly evolving ribbons leave a quiet area around the central form.
      for (let ribbon = 0; ribbon < 5; ribbon++) {
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, "#b9774900");
        gradient.addColorStop(0.3, `rgba(185,119,73,${0.065 - ribbon * 0.008})`);
        gradient.addColorStop(0.7, `rgba(159,95,88,${0.09 - ribbon * 0.01})`);
        gradient.addColorStop(1, "#9f5f5800");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1;
        for (let strand = 0; strand < 9; strand++) {
          ctx.beginPath();
          for (let step = 0; step <= 64; step++) {
            const x = (step / 64) * (width + 160) - 80;
            const phase = x / Math.max(width, 600) * 4.6 + time * 0.12 + ribbon * 0.7;
            const y = height * (0.16 + ribbon * 0.17) + Math.sin(phase) * height * 0.19
              + Math.cos(phase * 0.53 + time * 0.09) * 65 + strand * 4 + parallaxY;
            if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      const positions = dust.slice(0, width < 600 ? 36 : dust.length).map((star) => {
        let x = star.x * width + Math.sin(time * 0.13 + star.phase) * 22 + parallaxX * star.depth;
        let y = star.y * height + Math.cos(time * 0.1 + star.phase) * 18 + parallaxY * star.depth;
        const distance = Math.hypot(x - head.x, y - head.y);
        if (tracking && distance < 140 && distance > 1) {
          const force = (1 - distance / 140) * 18 * strength;
          x += (x - head.x) / distance * force;
          y += (y - head.y) / distance * force;
        }
        const centerFade = Math.abs(x - width / 2) < 210 && Math.abs(y - height / 2) < 160 ? 0.22 : 1;
        const alpha = (0.18 + (Math.sin(time * 0.7 + star.phase) + 1) * 0.17) * centerFade;
        ctx.fillStyle = `rgba(231,188,147,${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, star.depth * 1.5, 0, Math.PI * 2);
        ctx.fill();
        return { x, y, distance };
      });
      if (strength > 0.01) {
        for (let i = 0; i < positions.length; i++) {
          const a = positions[i];
          if (a.distance > 200) continue;
          for (let j = i + 1; j < positions.length; j++) {
            const b = positions[j];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (distance > 115 || b.distance > 200) continue;
            ctx.strokeStyle = `rgba(224,174,136,${(1 - distance / 115) * 0.2 * strength})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }

      if (tracking) {
        const oldX = head.x;
        const oldY = head.y;
        const follow = 1 - Math.exp(-dt * 20);
        head.x += (pointer.x - head.x) * follow;
        head.y += (pointer.y - head.y) * follow;
        const speed = Math.hypot(head.x - oldX, head.y - oldY);
        if (moving && speed > 1.5 && sparks.length < 80) {
          for (let i = 0; i < Math.min(3, Math.ceil(speed / 12)); i++) {
            sparks.push({ x: head.x, y: head.y, vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24, life: 1 });
          }
        }
        const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 180);
        glow.addColorStop(0, `rgba(224,174,136,${0.09 * strength})`);
        glow.addColorStop(0.4, `rgba(185,119,73,${0.035 * strength})`);
        glow.addColorStop(1, "#b9774900");
        ctx.fillStyle = glow;
        ctx.fillRect(head.x - 180, head.y - 180, 360, 360);
        tail.forEach((point, index) => {
          const target = index ? tail[index - 1] : head;
          const ease = 1 - Math.exp(-dt * (26 - index * 0.35));
          point.x += (target.x - point.x) * ease;
          point.y += (target.y - point.y) * ease;
        });
        // Three filaments separate with speed, taper, then dissolve at rest.
        for (let filament = -1; filament <= 1; filament++) {
          for (let i = 1; i < tail.length; i++) {
            const a = tail[i - 1];
            const b = tail[i];
            const taper = 1 - i / tail.length;
            const offset = Math.sin(i * 0.32 + time * 2) * filament * Math.min(speed * 0.3, 9);
            ctx.strokeStyle = `rgba(231,188,147,${taper * strength * (filament === 0 ? 0.55 : 0.2)})`;
            ctx.lineWidth = taper * (filament === 0 ? 1.7 : 0.8);
            ctx.beginPath(); ctx.moveTo(a.x + offset, a.y - offset); ctx.lineTo(b.x + offset, b.y - offset); ctx.stroke();
          }
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.life -= dt * 0.85;
        if (spark.life <= 0) { sparks.splice(i, 1); continue; }
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        ctx.fillStyle = `rgba(224,174,136,${spark.life * spark.life * 0.55})`;
        ctx.beginPath(); ctx.arc(spark.x, spark.y, spark.life * 1.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, visible]);

  return <canvas ref={canvasRef} className="code-screen-canvas" aria-hidden="true" />;
}

export function LandingGate() {
  const pathname = usePathname();
  const dialogRequest = useSyncExternalStore(subscribeCodeDialog, getCodeDialogRequest, getServerCodeDialogRequest);
  const hydrated = useHydrated();
  const { paused } = useMotionSetting();
  const [seen, setSeen] = useSessionValue(CODE_SCREEN_SEEN_KEY);
  const [requestedPath, setRequestedPath] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [state, formAction, pending] = useActionState(submitCode, { message: "" });
  const [edited, setEdited] = useState(true);
  const open = requestedPath === pathname || (hydrated && pathname === "/" && (dialogRequest !== null || seen !== "1"));

  useEffect(() => {
    if (pathname !== "/") clearCodeDialogRequest();
    const show = () => {
      setCode("");
      setEdited(true);
      setRequestedPath(pathname);
    };
    window.addEventListener(ACCESS_EVENT, show);
    return () => window.removeEventListener(ACCESS_EVENT, show);
  }, [pathname]);

  const close = () => {
    clearCodeDialogRequest();
    setSeen("1");
    setRequestedPath(null);
    setCode("");
    setEdited(true);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <DialogContent
        className="code-screen"
        showCloseButton={false}
        style={{ translate: "none" }}
        data-paused={paused || undefined}
      >
        <div className="code-screen-atmosphere" aria-hidden="true">
          <div className="code-screen-glow code-screen-glow-one" />
          <div className="code-screen-glow code-screen-glow-two" />
          <div className="code-screen-aurora" />
          <div className="code-screen-stars" />
          <div className="code-screen-orbit code-screen-orbit-one"><span /></div>
          <div className="code-screen-orbit code-screen-orbit-two"><span /></div>
        </div>
        <CodeAtmosphere active={open && !paused} />
        <div className="code-screen-body">
          <DialogTitle className="code-screen-title">Have a code?</DialogTitle>
          <DialogDescription className="code-screen-description">
            A little something, just for you.
          </DialogDescription>
          <form className="code-screen-form" action={formAction} onSubmit={() => setEdited(false)} aria-busy={pending}>
            <label htmlFor="code-screen-input" className="sr-only">Access code</label>
            <div className="code-screen-input-wrap">
              <input
                id="code-screen-input"
                name="code"
                type="text"
                value={code}
                onChange={(event) => { setCode(event.target.value); setEdited(true); }}
                readOnly={pending}
                maxLength={128}
                placeholder="Enter your code"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby="code-screen-status"
                required
              />
              <button type="submit" className="code-screen-submit" aria-label="Continue with code" disabled={pending || !code.trim()}>
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            </div>
            <p id="code-screen-status" role="status" className="code-screen-status">{pending ? "Checking code…" : !edited ? state.message : ""}</p>
          </form>
          <button type="button" className="code-screen-explore" onClick={close}>
            Skip to portfolio <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
