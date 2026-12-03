"use client";

import * as React from "react";
import { GithubGraph } from "@/components/github-graph";
import { projects, skills } from "@/lib/data";
import { useEditMode } from "@/lib/edit-mode";
import { SECTION_IDS, useSectionNav } from "@/lib/section-nav";
import type { SiteContent } from "@/lib/site-content";
import { choosePuzzle, showPuzzle, type LockPuzzle } from "@/lib/lock-challenge";

type Line = { type: "input" | "output"; text: string } | { type: "github" };

const COMPLETIONS = [
  "help", "whoami", "now", "principles", "hobbies", "challenge", "challenge next",
  "unlock", "about", "stack", "skills", "projects", "github", "contact", "sudo", "clear",
  ...SECTION_IDS.map((id) => `go ${id}`),
];

const HELP = [
  "available commands:",
  "  help        show this list",
  "  whoami      name, studies, work and principle",
  "  now         what I'm studying and working on",
  "  principles  how I approach life and work",
  "  hobbies     life outside of tech",
  "  challenge   random code lock: easy, medium or hard",
  "  challenge next  try a different lock",
  "  unlock <code>   submit your solution",
  "  about       who am I",
  "  stack       technologies used on this site",
  "  projects    what I've built",
  "  github      show my GitHub contribution graph",
  "  contact     how to reach me",
  "  go <section> navigate to home, about, skills, projects or contact",
  "  sudo        try it",
  "  clear       clear the terminal",
  "",
  "keyboard: Up/Down history · Tab autocomplete · Ctrl+L clear · Ctrl+C / Esc cancel",
];

function runCommand(raw: string, content: SiteContent): string[] {
  const cmd = raw.trim().toLowerCase();

  if (cmd === "") return [];
  if (cmd === "help") return HELP;
  if (cmd === "now") return [
    "STUDYING",
    "Computer Science · Majoring in Artificial Intelligence",
    "",
    "WORKING",
    "Full-time Laboratory Assistant @ BINUS University",
  ];
  if (cmd === "principles") return [
    "Balance Smart Work with Hard Work.",
    "",
    "Enjoy the moment. Think before you act.",
    "Whatever you do, make it useful.",
    "Keep your mind sharp. Mind your health.",
  ];
  if (cmd === "hobbies") return [
    "I play a range of sports. Always up for a game.",
    "",
    "FAVORITES",
    "Badminton, volleyball, and the gym.",
    "",
    "MODERATE",
    "Running and table tennis.",
    "",
    "GAMES",
    "Mobile Legends, PUBG, Valorant, and Clash of Clans.",
    "",
    "USED TO BE INTO",
    "Card games, card tricks, and Rubik's Cube.",
  ];
  if (cmd === "about")
    return [`${content.name} — ${content.role}`, content.tagline];
  if (cmd === "stack" || cmd === "skills")
    return skills.map((g) => `${g.category}: ${g.items.join(", ")}`);
  if (cmd === "projects")
    return projects.map((p) => `${p.title} — ${p.summary}`);
  if (cmd === "contact") return [`email: ${content.email}`];
  if (cmd.startsWith("sudo"))
    return ["nice try. permission denied (you're not root here either)."];
  if (cmd === "whoami") return [
    content.name,
    "Computer Science · Artificial Intelligence",
    "Full-time Laboratory Assistant @ BINUS University",
    "",
    "Balance Smart Work with Hard Work.",
  ];
  return [`command not found: ${cmd} — type "help" to see what works`];
}

export function Terminal() {
  const { content } = useEditMode();
  const { goToId } = useSectionNav();
  const [history, setHistory] = React.useState<Line[]>([
    { type: "output", text: `Welcome. Type "help" to get started.` },
  ]);
  const [input, setInput] = React.useState("");
  const [puzzle, setPuzzle] = React.useState<LockPuzzle | null>(null);
  const commandsRef = React.useRef<string[]>([]);
  const historyIndexRef = React.useRef<number | null>(null);
  const draftRef = React.useRef("");
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [history]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = input;
    const command = value.trim().toLowerCase();
    setInput("");
    historyIndexRef.current = null;
    draftRef.current = "";
    if (!command) return;
    if (commandsRef.current.at(-1) !== value) {
      commandsRef.current = [...commandsRef.current, value].slice(-100);
    }

    if (command === "clear") {
      setHistory([]);
      return;
    }

    if (command === "github") {
      setHistory((prev) => [
        ...prev,
        { type: "input", text: value },
        { type: "github" },
      ]);
      return;
    }

    let output: string[];
    const [action, destination, ...extra] = command.split(/\s+/);
    if (command === "challenge" || command === "challenge next") {
      const nextPuzzle = choosePuzzle(puzzle);
      setPuzzle(nextPuzzle);
      output = showPuzzle(nextPuzzle);
    } else if (action === "unlock") {
      if (!puzzle) {
        output = ['No active lock. Type "challenge" to start.'];
      } else if (extra.length || !new RegExp(`^\\d{${puzzle.answer.length}}$`).test(destination ?? "") || new Set(destination).size !== puzzle.answer.length) {
        output = [`Use unlock followed by ${puzzle.answer.length} digits, with no spaces or repeats.`];
      } else if (destination === puzzle.answer) {
        output = ['ACCESS GRANTED. Well reasoned.', 'Type "challenge next" for another lock.'];
      } else {
        output = ["ACCESS DENIED. Recheck the clues."];
      }
    } else if (action === "go") {
      const section = SECTION_IDS.find((id) => id === destination);
      if (section && extra.length === 0) {
        output = [`Opening ${section}...`];
        goToId(section);
      } else {
        output = ["Usage: go <section>", `Sections: ${SECTION_IDS.join(", ")}`];
      }
    } else {
      output = runCommand(value, content);
    }
    setHistory((prev) => [
      ...prev,
      { type: "input", text: value },
      ...output.map((text): Line => ({ type: "output", text })),
    ]);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const commands = commandsRef.current;
      if (!commands.length) return;
      const current = historyIndexRef.current;
      if (e.key === "ArrowUp") {
        if (current === null) draftRef.current = input;
        const index = current === null ? commands.length - 1 : Math.max(0, current - 1);
        historyIndexRef.current = index;
        setInput(commands[index]);
      } else if (current !== null) {
        const index = current + 1;
        historyIndexRef.current = index < commands.length ? index : null;
        setInput(index < commands.length ? commands[index] : draftRef.current);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setHistory([]);
    } else if ((e.ctrlKey && e.key.toLowerCase() === "c") || e.key === "Escape") {
      // Let selected text keep its usual copy shortcut.
      if (e.key !== "Escape" && e.currentTarget.selectionStart !== e.currentTarget.selectionEnd) return;
      e.preventDefault();
      setHistory((prev) => [...prev, { type: "input", text: `${input}^C` }]);
      setInput("");
      historyIndexRef.current = null;
      draftRef.current = "";
    } else if (e.key === "Tab" && !e.shiftKey && input.trim()) {
      e.preventDefault();
      const prefix = input.trimStart().toLowerCase();
      const matches = COMPLETIONS.filter((command) => command.startsWith(prefix));
      if (matches.length === 1) {
        setInput(`${matches[0]} `);
      } else if (matches.length > 1) {
        const common = [...matches[0]].reduce((prefix, digit, index) =>
          prefix.length === index && matches.every((match) => match[index] === digit) ? prefix + digit : prefix, "");
        if (common.length > prefix.length) setInput(common);
        else setHistory((prev) => [...prev, { type: "output", text: matches.join("  ") }]);
      }
    }
  }

  return (
    <div
      className="rounded-lg border border-border/60 bg-black font-mono text-sm text-green-400 shadow-inner"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="size-2.5 rounded-full bg-red-500/70" />
        <span className="size-2.5 rounded-full bg-yellow-500/70" />
        <span className="size-2.5 rounded-full bg-green-500/70" />
        <span className="ml-2 text-xs text-white/40">guest@portfolio:~</span>
      </div>

      <div ref={scrollRef} className="h-64 space-y-1 overflow-y-auto p-4 wrap-anywhere">
        {history.map((line, i) => (
          <div key={i}>
            {line.type === "github" ? <GithubGraph /> : line.type === "input" ? (
              <p>
                <span className="text-green-500">guest@portfolio</span>
                <span className="text-white/50">:~$ </span>
                {line.text}
              </p>
            ) : (
              <p className="min-h-[1.5em] whitespace-pre-wrap text-white/70">{line.text}</p>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex min-w-0 items-center border-t border-white/10 px-4 py-2 text-xs sm:text-sm">
        <span className="text-green-500">guest@portfolio</span>
        <span className="text-white/50">:~$&nbsp;</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-green-400 outline-none"
          autoComplete="off"
          spellCheck={false}
          aria-label="Terminal input"
        />
      </form>
    </div>
  );
}
