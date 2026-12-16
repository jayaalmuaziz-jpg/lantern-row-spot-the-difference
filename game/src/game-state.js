// Pure game rules: finding differences, scoring, hints and the clock.
// Kept separate from drawing so the logic can be read (and tested) alone.

export function createState(level, carryScore = 0) {
  return {
    level,
    found: new Set(),
    score: carryScore,
    secondsLeft: level.seconds,
    hintsLeft: level.hints,
    mistakes: 0,
    combo: 0,
    paused: false,
    finished: false,
    hintId: null,
    hintUntil: 0,
    lastGuess: null,
  };
}

export function remaining(state) {
  return state.level.differences.length - state.found.size;
}

// A guess is in panel coordinates, whichever panel was clicked.
// Returns "found", "already", "wrong" or "over".
export function guess(state, x, y, now) {
  if (state.finished || state.paused) return "over";
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of state.level.differences) {
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist < nearestDist) {
      nearest = diff;
      nearestDist = dist;
    }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (state.found.has(nearest.id)) return "already";
    state.found.add(nearest.id);
    state.combo += 1;
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    if (state.hintId === nearest.id) state.hintId = null;
    state.lastGuess = { x: nearest.x, y: nearest.y, kind: "found", at: now, label: nearest.label, points };
    if (remaining(state) === 0) {
      state.finished = true;
      state.score += Math.ceil(state.secondsLeft) * 5;
    }
    return "found";
  }
  state.mistakes += 1;
  state.combo = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.lastGuess = { x, y, kind: "wrong", at: now };
  if (state.secondsLeft <= 0) state.finished = true;
  return "wrong";
}

// Points at one unfound difference for a few seconds, at a score cost.
export function useHint(state, now) {
  if (state.finished || state.paused || state.hintsLeft <= 0) return null;
  const unfound = state.level.differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return null;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.combo = 0;
  state.hintId = pick.id;
  state.hintUntil = now + 2600;
  return pick;
}

// Advances the clock by dt seconds; returns true when time runs out.
export function tick(state, dt) {
  if (state.finished || state.paused) return false;
  state.secondsLeft = Math.max(0, state.secondsLeft - dt);
  if (state.secondsLeft <= 0) {
    state.finished = true;
    return true;
  }
  return false;
}

export function formatClock(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
