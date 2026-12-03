import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const exports = {};
vm.runInNewContext(
  ts.transpileModule(
    fs.readFileSync(
      new URL("../src/lib/chapter-motion.ts", import.meta.url),
      "utf8",
    ),
    {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    },
  ).outputText,
  { exports },
);
const { chapterMotion } = exports;

test("tall chapters hold a neutral reading pose while their content is in view", () => {
  for (const top of [80, 0, -400, -1000]) {
    const pose = chapterMotion(top, 2000, 900, 3);
    assert.equal(pose.enter, 0);
    assert.equal(pose.exit, 0);
    assert.equal(pose.scale, 1);
    assert.equal(pose.opacity, 1);
  }
});

test("chapter transitions reverse deterministically without lateral slides or rotation", () => {
  const arriving = chapterMotion(500, 900, 900, 1);
  const leaving = chapterMotion(-500, 900, 900, 1);
  assert.ok(arriving.y > 0 && leaving.y < 0);
  for (const pose of [arriving, leaving]) {
    assert.equal(pose.x, 0);
    assert.equal(pose.turn, 0);
    assert.equal(pose.tilt, 0);
    assert.equal(pose.depth, 0);
  }
  assert.deepEqual(chapterMotion(500, 900, 900, 1), arriving);
});

test("compact motion is gentler and all overscroll transforms stay bounded", () => {
  const desktop = chapterMotion(500, 900, 900, 1);
  const mobile = chapterMotion(500, 900, 900, 1, true);
  assert.ok(Math.abs(mobile.y) < Math.abs(desktop.y));
  assert.ok(mobile.scale > desktop.scale);
  for (const top of [-100000, -900, 0, 900, 100000]) {
    const pose = chapterMotion(top, 900, 900, 0);
    assert.ok(Object.values(pose).every(Number.isFinite));
    assert.ok(pose.scale >= 0.88 && pose.scale <= 1);
    assert.ok(pose.opacity >= 0 && pose.opacity <= 1);
  }
});

test("Home fades out fully and About fades in progressively", () => {
  const home = [0, -200, -400, -900].map((top) => chapterMotion(top, 900, 900, 0));
  assert.equal(home[0].opacity, 1);
  assert.equal(home.at(-1).opacity, 0);
  for (let i = 1; i < home.length; i++) assert.ok(home[i].opacity < home[i - 1].opacity);

  const about = [900, 600, 300, 80].map((top) => chapterMotion(top, 900, 900, 1));
  assert.equal(about[0].opacity, 0);
  assert.equal(about.at(-1).opacity, 1);
  for (let i = 1; i < about.length; i++) assert.ok(about[i].opacity > about[i - 1].opacity);
});
