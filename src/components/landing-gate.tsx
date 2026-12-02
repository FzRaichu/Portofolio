"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useVisitor } from "@/lib/visitor";
import { AUTO_EDIT_KEY } from "@/lib/edit-mode";
import { useHydrated, useSessionValue, writeSessionValue } from "@/lib/browser-state";

export const ACCESS_EVENT = "portfolio:open-access";
const CODE_SCREEN_SEEN_KEY = "portfolio_code_screen_seen";
type Step = "name" | "code" | "unavailable";

export function LandingGate() {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { setVisitorName } = useVisitor();
  const [seen, setSeen] = useSessionValue(CODE_SCREEN_SEEN_KEY);
  const [requested, setRequested] = useState(false);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<Step>("name");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const open = requested || (hydrated && pathname === "/" && seen !== "1");

  useEffect(() => {
    const show = () => {
      setStep("name");
      setName("");
      setPassword("");
      setError("");
      setRequested(true);
    };
    window.addEventListener(ACCESS_EVENT, show);
    return () => window.removeEventListener(ACCESS_EVENT, show);
  }, []);

  const close = () => {
    setSeen("1");
    setRequested(false);
    setPassword("");
    setError("");
    setStep("name");
  };

  const explore = () => {
    if (name.trim()) setVisitorName(name.trim());
    close();
  };

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    if (step === "name") {
      setError("");
      setStep(name.trim().toLowerCase() === "ferciano" ? "code" : "unavailable");
      return;
    }
    if (step !== "code") return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Ferciano", password }),
      });
      if (!response.ok) {
        setError("That code didn't match. Please try again.");
        return;
      }
      writeSessionValue(AUTO_EDIT_KEY, "1");
      close();
      router.refresh();
    } catch {
      setError("Couldn't connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const back = () => {
    setStep("name");
    setPassword("");
    setError("");
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <DialogContent className="code-screen" showCloseButton={false} style={{ translate: "none" }}>
        <div className="code-screen-art" aria-hidden="true">
          <div className="code-screen-brand"><span>✳</span> ferciano.</div>
          <div className="code-screen-orbit code-screen-orbit-one" />
          <div className="code-screen-orbit code-screen-orbit-two" />
          <div className="code-screen-beacon" />
          <div className="code-screen-art-copy">
            <span className="micro-label">A PERSONAL CORNER OF THE INTERNET</span>
            <p>Every journey<br /><em>starts somewhere.</em></p>
            <small>Some pages are for everyone. Some are made for one person.</small>
          </div>
          <span className="code-screen-art-index">FERCIANO / 001 — ACCESS</span>
        </div>

        <div className="code-screen-panel">
          <div className="code-screen-panel-top">
            <span className="micro-label">FOR YOU / {step === "code" ? "02" : "01"}</span>
            <button type="button" className="code-screen-close" onClick={close} aria-label="Close code screen">
              <X size={18} />
            </button>
          </div>

          <div className="code-screen-body" key={step}>
            <div className="code-screen-step" aria-hidden="true">
              <span className="is-current" /><span className={step === "code" ? "is-current" : ""} />
            </div>
            <DialogHeader>
              <p className="eyebrow">{step === "code" ? "A PRIVATE DOOR" : "A SMALL DOOR"}</p>
              <DialogTitle className="code-screen-title">
                {step === "name" ? "Who’s here?" : step === "code" ? "Welcome back." : "Not yet, " + name.trim() + "."}
              </DialogTitle>
              <DialogDescription className="code-screen-description">
                {step === "name"
                  ? "Have a private invitation? Enter the name it was made for. You can explore the portfolio anytime."
                  : step === "code"
                    ? "Enter your access code to continue to your space."
                    : "There isn’t a private page ready for this name yet. The portfolio is open to explore."}
              </DialogDescription>
            </DialogHeader>

            {step !== "unavailable" && (
              <form onSubmit={submit} className="code-screen-form">
                <label htmlFor="code-screen-input">{step === "name" ? "YOUR NAME" : "ACCESS CODE"}</label>
                <input
                  id="code-screen-input"
                  key={step}
                  autoFocus={step === "code"}
                  type={step === "code" ? "password" : "text"}
                  value={step === "code" ? password : name}
                  onChange={(event) => {
                    if (step === "code") setPassword(event.target.value);
                    else setName(event.target.value);
                    setError("");
                  }}
                  maxLength={step === "name" ? 60 : 128}
                  placeholder={step === "name" ? "What should I call you?" : "Enter your code"}
                  autoComplete={step === "name" ? "name" : "current-password"}
                  required
                />
                {error && <p role="alert" className="code-screen-error">{error}</p>}
                <button type="submit" className="code-screen-submit" disabled={loading}>
                  {loading ? "Checking…" : step === "name" ? "Continue" : "Enter your space"}
                  <ArrowUpRight size={18} />
                </button>
              </form>
            )}

            <div className="code-screen-actions">
              {step !== "name" && (
                <button type="button" className="code-screen-back" onClick={back}>
                  <ArrowLeft size={15} /> Try another name
                </button>
              )}
              <button type="button" className="code-screen-explore" onClick={explore}>
                Explore portfolio <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
          <div className="code-screen-panel-bottom"><span>FERCIANO WIRAWAN</span><span>DEVELOPER · TANGERANG</span></div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
