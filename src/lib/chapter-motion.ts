const clamp = (value: number) => Math.max(0, Math.min(1, value));

// Physical viewport progress, independent of chapter height. Long chapters hold
// their reading pose until the last viewport of content begins to leave.
export function chapterMotion(
  top: number,
  height: number,
  viewport: number,
  index: number,
  compact = false,
) {
  const view = Math.max(1, viewport);
  const enter = clamp((top - view * 0.16) / (view * 0.84));
  const exit = clamp(
    (-top - Math.max(0, height - view) - view * 0.12) / (view * 0.78),
  );
  const arrival = enter * enter * (3 - 2 * enter);
  const departure = exit * exit * (3 - 2 * exit);
  const strength = compact ? 0.32 : 1;
  const travel = arrival + departure;
  return {
    enter: arrival,
    exit: departure,
    x: 0,
    y: (arrival * 28 - departure * (index === 0 ? 32 : 20)) * strength,
    depth: 0,
    turn: 0,
    tilt: 0,
    scale: 1 - travel * 0.025 * strength,
    opacity: (1 - arrival) * (1 - departure),
  };
}
