export type LockClue = { guess: string; placed: number; misplaced: number };
export type LockPuzzle = {
  level: "Easy" | "Medium" | "Hard";
  answer: string;
} & (
  | { kind: "rules"; clues: string[] }
  | { kind: "positions"; clues: LockClue[] }
);

export const LOCK_PUZZLES: LockPuzzle[] = [
  {
    level: "Easy", answer: "319", kind: "rules",
    clues: [
      "The first digit is odd.",
      "The first and third digits are multiples of 3.",
      "The first digit is less than the third.",
      "The first digit is greater than the second.",
      "The second and third digits add up to 10.",
    ],
  },
  {
    level: "Medium", answer: "7306", kind: "positions",
    clues: [
      { guess: "1402", placed: 1, misplaced: 0 },
      { guess: "0341", placed: 1, misplaced: 1 },
      { guess: "7510", placed: 1, misplaced: 1 },
      { guess: "0162", placed: 0, misplaced: 2 },
    ],
  },
  {
    level: "Hard", answer: "90527", kind: "positions",
    clues: [
      { guess: "16834", placed: 0, misplaced: 0 },
      { guess: "10634", placed: 1, misplaced: 0 },
      { guess: "01324", placed: 1, misplaced: 1 },
      { guess: "01267", placed: 1, misplaced: 2 },
      { guess: "01534", placed: 1, misplaced: 1 },
    ],
  },
];

export function scoreGuess(answer: string, guess: string) {
  let placed = 0;
  let total = 0;
  for (let i = 0; i < guess.length; i++) {
    if (answer[i] === guess[i]) placed++;
    if (answer.includes(guess[i])) total++;
  }
  return { placed, misplaced: total - placed };
}

export function describeClue(clue: LockClue) {
  const digits = clue.guess.split("").join(" ");
  const total = clue.placed + clue.misplaced;
  if (total === 0) return `${digits} => No digits correct.`;
  return `${digits} => ${total} correct: ${clue.placed} well placed, ${clue.misplaced} misplaced.`;
}

export function choosePuzzle(previous: LockPuzzle | null, random = Math.random) {
  const choices = LOCK_PUZZLES.filter((puzzle) => puzzle !== previous);
  return choices[Math.min(choices.length - 1, Math.max(0, Math.floor(random() * choices.length)))];
}

export function showPuzzle(puzzle: LockPuzzle) {
  return [
    `CRACK THE LOCK / ${puzzle.level.toUpperCase()} / ${puzzle.answer.length} DIGITS`,
    "Digits 0–9. No repeats. A leading zero is allowed.",
    ...(puzzle.kind === "positions" ? ["Every count is exact. Uncounted digits are not in the code."] : []),
    "",
    ...(puzzle.kind === "rules" ? puzzle.clues.map((clue) => `• ${clue}`) : puzzle.clues.map(describeClue)),
    "",
    "unlock <code> · challenge next",
  ];
}
