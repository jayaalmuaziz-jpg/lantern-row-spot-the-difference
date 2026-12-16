// Lantern Row: wires the scenes and rules to the page — canvas panels,
// click and keyboard input, HUD, markers, hints and level flow.

import { LEVELS, PANEL_W, PANEL_H } from "./scene-data.js";
import { drawPanel } from "./draw-scene.js";
import { createState, guess, useHint, tick, remaining, formatClock } from "./game-state.js";
import { playFound, playWrong, playHint, playWin, playLose } from "./sound.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const PANEL_Y = 15;
const LEFT_X = 10;
const RIGHT_X = LEFT_X + PANEL_W + 20;

const el = (id) => document.getElementById(id);
const hud = {
  levelName: el("level-name"),
  remaining: el("remaining-number"),
  found: el("found-count"),
  score: el("score"),
  clock: el("clock"),
  timerBar: el("timer-bar"),
  hintsLeft: el("hints-left"),
  hintButton: el("hint-button"),
  pauseButton: el("pause-button"),
  message: el("message"),
  dots: el("dots"),
  overlay: el("overlay"),
  overlayTitle: el("overlay-title"),
  overlayText: el("overlay-text"),
  overlayButton: el("overlay-button"),
};

let levelIndex = 0;
let state = createState(LEVELS[0]);
let crosshair = { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0, visible: false };
let shakeUntil = 0;
let frozen = false;

function startLevel(index, carryScore = 0) {
  levelIndex = index;
  state = createState(LEVELS[index], carryScore);
  crosshair = { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0, visible: false };
  hud.overlay.hidden = true;
  hud.message.textContent = "Click either picture where they differ. Wrong clicks cost 5 seconds.";
  syncHud();
}

function syncHud() {
  const total = state.level.differences.length;
  hud.levelName.textContent = state.level.name;
  hud.remaining.textContent = String(remaining(state));
  hud.found.textContent = `${state.found.size} / ${total}`;
  hud.score.textContent = String(state.score);
  hud.clock.textContent = formatClock(state.secondsLeft);
  hud.hintsLeft.textContent = String(state.hintsLeft);
  hud.hintButton.disabled = state.hintsLeft <= 0 || state.finished;
  hud.pauseButton.textContent = state.paused ? "Resume (P)" : "Pause (P)";
  const fraction = state.secondsLeft / state.level.seconds;
  hud.timerBar.style.width = `${Math.max(0, fraction * 100)}%`;
  hud.timerBar.classList.toggle("low", state.secondsLeft <= 30);
  hud.dots.replaceChildren(...state.level.differences.map((diff) => {
    const dot = document.createElement("span");
    dot.className = state.found.has(diff.id) ? "dot found" : "dot";
    return dot;
  }));
}

function drawMarker(x, y, diff, now) {
  const pulse = 1 + Math.sin(now / 280) * 0.05;
  ctx.beginPath();
  ctx.arc(x, y, diff.r * 0.72 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 5;
  ctx.shadowColor = "rgba(255,190,60,0.9)";
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, diff.r * 0.72 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(122,59,18,0.85)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // A small check badge at the ring's edge.
  const bx = x + diff.r * 0.52;
  const by = y - diff.r * 0.52;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#3fae5a";
  ctx.fill();
  ctx.strokeStyle = "#eaffea";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.stroke();
}

function drawSparkles(x, y, age) {
  if (age > 700) return;
  const t = age / 700;
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + t * 1.4;
    const dist = 14 + t * 46;
    const sx = x + Math.cos(angle) * dist;
    const sy = y + Math.sin(angle) * dist;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.4 - t * 2, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe9a8";
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWrongMark(x, y, age) {
  if (age > 650) return;
  ctx.globalAlpha = 1 - age / 650;
  ctx.strokeStyle = "#ff4d6d";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 14);
  ctx.lineTo(x + 14, y + 14);
  ctx.moveTo(x + 14, y - 14);
  ctx.lineTo(x - 14, y + 14);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawHintRing(x, y, diff, now) {
  const wave = (now % 900) / 900;
  ctx.beginPath();
  ctx.arc(x, y, diff.r * (0.55 + wave * 0.75), 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(95,240,220,${0.95 - wave * 0.75})`;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#5ff0dc";
  ctx.fill();
}

function drawCrosshair(now) {
  if (!crosshair.visible) return;
  const originX = crosshair.panel === 0 ? LEFT_X : RIGHT_X;
  const x = originX + crosshair.x;
  const y = PANEL_Y + crosshair.y;
  ctx.strokeStyle = "#5ff0dc";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 17 + Math.sin(now / 200) * 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y);
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y);
  ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8);
  ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 26);
  ctx.stroke();
}

function render(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const shaking = now < shakeUntil;
  const shakeX = shaking ? Math.sin(now / 18) * 5 * ((shakeUntil - now) / 320) : 0;
  const changed = new Set(state.level.differences.map((d) => d.id));

  for (const [originX, set] of [[LEFT_X, null], [RIGHT_X, changed]]) {
    ctx.save();
    ctx.translate(originX + shakeX, PANEL_Y);
    drawPanel(ctx, state.level, set);
    for (const diff of state.level.differences) {
      if (state.found.has(diff.id)) drawMarker(diff.x, diff.y, diff, now);
    }
    if (state.hintId && now < state.hintUntil) {
      const diff = state.level.differences.find((d) => d.id === state.hintId);
      if (diff) drawHintRing(diff.x, diff.y, diff, now);
    }
    if (state.lastGuess) {
      const age = now - state.lastGuess.at;
      if (state.lastGuess.kind === "found") drawSparkles(state.lastGuess.x, state.lastGuess.y, age);
      else drawWrongMark(state.lastGuess.x, state.lastGuess.y, age);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(originX + shakeX, PANEL_Y, PANEL_W, PANEL_H, 14);
    ctx.strokeStyle = "rgba(255,217,138,0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Centre divider badge.
  ctx.beginPath();
  ctx.arc(LEFT_X + PANEL_W + 10, PANEL_Y + PANEL_H / 2, 17, 0, Math.PI * 2);
  ctx.fillStyle = "#33255c";
  ctx.fill();
  ctx.strokeStyle = "#ffd98a";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("vs", LEFT_X + PANEL_W + 10, PANEL_Y + PANEL_H / 2 + 1);

  drawCrosshair(now);
  if (state.paused && !state.finished) {
    ctx.fillStyle = "rgba(18,12,38,0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText("Paused", canvas.width / 2, canvas.height / 2);
  }
}

function endLevel(won) {
  const last = levelIndex >= LEVELS.length - 1;
  if (won) {
    playWin();
    hud.overlayTitle.textContent = last ? "You found them all!" : "Level complete!";
    hud.overlayText.textContent = last
      ? `Every difference in all three scenes, found. Final score ${state.score} with ${state.mistakes} wrong clicks along the way.`
      : `All ${state.level.differences.length} differences found with ${formatClock(state.secondsLeft)} to spare. Score so far: ${state.score}.`;
    hud.overlayButton.textContent = last ? "Play again" : "Next level";
  } else {
    playLose();
    hud.overlayTitle.textContent = "Time's up";
    hud.overlayText.textContent =
      `${remaining(state)} difference${remaining(state) === 1 ? "" : "s"} stayed hidden in ${state.level.name}. Score: ${state.score}.`;
    hud.overlayButton.textContent = "Try this level again";
  }
  hud.overlay.hidden = false;
  hud.overlayButton.focus();
  syncHud();
}

function makeGuess(x, y) {
  const now = performance.now();
  const result = guess(state, x, y, now);
  if (result === "found") {
    playFound(state.combo);
    hud.message.textContent =
      `Found it — ${state.lastGuess.label}. +${state.lastGuess.points} points` +
      (state.combo > 1 ? ` · combo x${state.combo}` : "") +
      ` · ${remaining(state)} remaining.`;
    if (state.finished) endLevel(true);
  } else if (result === "already") {
    hud.message.textContent = "That one is already marked. Keep hunting.";
  } else if (result === "wrong") {
    playWrong();
    shakeUntil = now + 320;
    hud.message.textContent = `Not there — minus 5 seconds. ${remaining(state)} still hiding.`;
    if (state.finished) endLevel(false);
  }
  syncHud();
}

canvas.addEventListener("pointerdown", (event) => {
  if (state.finished || state.paused) return;
  const bounds = canvas.getBoundingClientRect();
  const px = (event.clientX - bounds.left) * (canvas.width / bounds.width);
  const py = (event.clientY - bounds.top) * (canvas.height / bounds.height);
  const inLeft = px >= LEFT_X && px <= LEFT_X + PANEL_W;
  const inRight = px >= RIGHT_X && px <= RIGHT_X + PANEL_W;
  if ((!inLeft && !inRight) || py < PANEL_Y || py > PANEL_Y + PANEL_H) return;
  crosshair.visible = false;
  makeGuess(px - (inLeft ? LEFT_X : RIGHT_X), py - PANEL_Y);
});

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  hud.message.textContent = state.paused ? "Paused. Press P to keep hunting." : "Back to the hunt.";
  syncHud();
}

function askHint() {
  const pick = useHint(state, performance.now());
  if (pick) {
    playHint();
    hud.message.textContent = `Hint used (−50). Watch the teal ring — ${state.hintsLeft} hint${state.hintsLeft === 1 ? "" : "s"} left.`;
  } else if (state.hintsLeft <= 0) {
    hud.message.textContent = "No hints left on this level. Trust your eyes.";
  }
  syncHud();
}

hud.hintButton.addEventListener("click", askHint);
hud.pauseButton.addEventListener("click", togglePause);
el("restart-button").addEventListener("click", () => startLevel(levelIndex, 0));
hud.overlayButton.addEventListener("click", () => {
  if (remaining(state) === 0 && levelIndex < LEVELS.length - 1) {
    startLevel(levelIndex + 1, state.score);
  } else {
    startLevel(0, 0);
  }
});

window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 26 : 13;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[event.key]) {
    event.preventDefault();
    crosshair.visible = true;
    crosshair.x = Math.min(PANEL_W - 8, Math.max(8, crosshair.x + moves[event.key][0]));
    crosshair.y = Math.min(PANEL_H - 8, Math.max(8, crosshair.y + moves[event.key][1]));
  } else if (event.key === "Tab") {
    event.preventDefault();
    crosshair.visible = true;
    crosshair.panel = crosshair.panel === 0 ? 1 : 0;
  } else if (event.key === "Enter" || event.key === " ") {
    if (document.activeElement === canvas || crosshair.visible) {
      event.preventDefault();
      crosshair.visible = true;
      makeGuess(crosshair.x, crosshair.y);
    }
  } else if (event.key === "h" || event.key === "H") {
    askHint();
  } else if (event.key === "p" || event.key === "P") {
    togglePause();
  }
});

// Preset scenes for the entry screenshots: real game states, reached the
// same way a player reaches them, with the clock held still for the shot.
function applyShotPreset() {
  const match = /shot=([1-4])/.exec(window.location.hash);
  if (!match) return;
  const presets = {
    1: { level: 0, found: ["moon", "tea-sign", "hanging-lantern", "cat-tail"], score: 475, seconds: 132 },
    2: { level: 1, found: ["sun-rays", "green-apple", "cart-pumpkins"], score: 900, seconds: 108 },
    3: { level: 2, found: ["lighthouse-beam", "sail-stripe", "boat-flag", "buoy-colour", "anchor"], score: 1650, seconds: 84 },
    4: { level: 0, found: ["moon", "string-bulb", "balloon"], score: 325, seconds: 141, hint: "banner-flag" },
  };
  const preset = presets[match[1]];
  startLevel(preset.level, 0);
  state.found = new Set(preset.found);
  state.score = preset.score;
  state.secondsLeft = preset.seconds;
  if (preset.hint) {
    state.hintId = preset.hint;
    state.hintUntil = performance.now() + 60_000;
    state.hintsLeft -= 1;
  }
  hud.message.textContent =
    `Found ${preset.found.length} so far — ${remaining(state)} differences still hiding. Click either picture.`;
  frozen = true;
  syncHud();
}

applyShotPreset();
syncHud();

let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  if (!frozen && tick(state, dt)) endLevel(false);
  if (!frozen) syncHud();
  render(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
