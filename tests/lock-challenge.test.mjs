import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const exports = {};
vm.runInNewContext(ts.transpileModule(
  fs.readFileSync(new URL("../src/lib/lock-challenge.ts", import.meta.url), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText, { exports });
const { LOCK_PUZZLES, scoreGuess, choosePuzzle, showPuzzle } = exports;

for (const puzzle of LOCK_PUZZLES) {
  test(`${puzzle.level} lock has exactly one solution, including leading-zero candidates`, () => {
    const solutions = [];
    for (let n = 0; n < 10 ** puzzle.answer.length; n++) {
      const candidate = String(n).padStart(puzzle.answer.length, "0");
      if (new Set(candidate).size !== candidate.length) continue;
      const [first, second, third] = [...candidate].map(Number);
      const matches = puzzle.kind === "rules"
        ? first % 2 === 1 && first % 3 === 0 && third % 3 === 0
          && first < third && first > second && second + third === 10
        : puzzle.clues.every((clue) => {
        const score = scoreGuess(candidate, clue.guess);
        return score.placed === clue.placed && score.misplaced === clue.misplaced;
      });
      if (matches) solutions.push(candidate);
    }
    assert.deepEqual(solutions, [puzzle.answer]);
    assert.ok(showPuzzle(puzzle).includes("Digits 0–9. No repeats. A leading zero is allowed."));
  });
}

test("Easy displays the five arithmetic clues without positional-clue instructions", () => {
  const easy = LOCK_PUZZLES.find((puzzle) => puzzle.level === "Easy");
  assert.equal(easy.answer, "319");
  const output = showPuzzle(easy).join("\n");
  for (const clue of [
    "The first digit is odd.",
    "The first and third digits are multiples of 3.",
    "The first digit is less than the third.",
    "The first digit is greater than the second.",
    "The second and third digits add up to 10.",
  ]) assert.ok(output.includes(clue));
  assert.ok(!output.includes("Every count is exact"));
  assert.ok(output.includes("unlock <code>"));
});

test("random selection reaches every level and never repeats the previous puzzle", () => {
  for (let i = 0; i < LOCK_PUZZLES.length; i++) {
    assert.equal(choosePuzzle(null, () => (i + 0.5) / LOCK_PUZZLES.length), LOCK_PUZZLES[i]);
  }
  for (const previous of LOCK_PUZZLES) {
    for (const random of [0, 0.49, 0.99]) {
      assert.notEqual(choosePuzzle(previous, () => random), previous);
    }
  }
});
