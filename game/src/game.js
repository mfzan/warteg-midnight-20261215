// Warteg at Midnight — a spot-the-difference mystery in eight scenes.
// The left picture is 23:59, the right is 00:07. A cat thief crossed the
// scene between them; every difference is a clue in the detective journal.

import { SCENES, TOTAL_DIFFS } from "./scenes.js";
import { drawScene, diffPoint } from "./art.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const cvL = $("cvL"), cvR = $("cvR");
const W = 800, H = 500;

const state = {
  level: 0,
  mode: "story",           // story | time | zen
  found: new Set(),
  solved: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  lives: 3,
  seconds: 0,
  hints: 3,
  hintAt: null,            // diff index currently ringed by a hint
  wrongAt: null,           // {x, y, side, until}
  cursor: { x: 50, y: 31, on: false },
  finished: false,
  shot: false,
};

const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;

function fmtTime(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ---------- rendering ----------
function drawPanel(cv, mutated, side) {
  const ctx = cv.getContext("2d");
  drawScene(ctx, scene(), state.level, mutated, W, H);

  // Rings on every difference found so far, mirrored on both pictures.
  for (const di of state.found) {
    const p = diffPoint(scene(), scene().diffs[di]);
    const x = (p.x / 100) * W, y = (p.y / 62.5) * H, r = (p.r / 100) * W;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.lineWidth = 7; ctx.strokeStyle = "rgba(63,164,106,0.35)"; ctx.stroke();
    ctx.lineWidth = 3.4; ctx.strokeStyle = "#2f9e5f"; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#2f9e5f"; ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + r * 0.72 - 6, y - r * 0.72);
    ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 5);
    ctx.lineTo(x + r * 0.72 + 7, y - r * 0.72 - 6);
    ctx.stroke();
  }

  // Hint ring pulses around one unfound difference.
  if (state.hintAt !== null && !state.found.has(state.hintAt)) {
    const p = diffPoint(scene(), scene().diffs[state.hintAt]);
    const x = (p.x / 100) * W, y = (p.y / 62.5) * H;
    const pulse = state.shot ? 0.5 : (Math.sin(performance.now() / 220) + 1) / 2;
    ctx.beginPath(); ctx.arc(x, y, 34 + pulse * 14, 0, Math.PI * 2);
    ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.strokeStyle = "#ffd93d"; ctx.stroke(); ctx.setLineDash([]);
  }

  // Red X where the last wrong guess landed.
  if (state.wrongAt && state.wrongAt.side === side && performance.now() < state.wrongAt.until) {
    const { x, y } = state.wrongAt;
    ctx.strokeStyle = "#ff5964"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
  }

  // Keyboard magnifier.
  if (state.cursor.on && side === "L") {
    const x = (state.cursor.x / 100) * W, y = (state.cursor.y / 62.5) * H;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.lineWidth = 3.4; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.lineWidth = 1.6; ctx.strokeStyle = "rgba(20,16,40,0.8)";
    ctx.beginPath(); ctx.arc(x, y, 33, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 22); ctx.lineTo(x + 42, y + 42);
    ctx.lineWidth = 7; ctx.strokeStyle = "#8a5a3b"; ctx.stroke();
  }
}

function render() {
  drawPanel(cvL, false, "L");
  drawPanel(cvR, true, "R");
  $("remain").textContent = remaining();
  $("found").textContent = `${state.found.size} / ${scene().diffs.length}`;
  $("score").textContent = state.score;
  $("streak").textContent = `×${state.streak}`;
  $("timer").textContent = fmtTime(state.seconds);
  $("hearts").textContent = state.mode === "zen" ? "∞" :
    "♥".repeat(Math.max(0, state.lives)) + "♡".repeat(Math.max(0, 3 - state.lives));
  $("sceneName").textContent = `${state.level + 1}. ${scene().name}`;
  $("sceneSub").textContent = scene().sub;
  $("pips").innerHTML = scene().diffs
    .map((_, i) => `<div class="pip${state.found.has(i) ? " found" : ""}"></div>`).join("");
  $("levels").innerHTML = SCENES.map((s, i) =>
    `<button data-level="${i}" title="${s.name}" class="${i === state.level ? "on" : state.solved.has(i) ? "done" : ""}">${state.solved.has(i) && i !== state.level ? "✓" : i + 1}</button>`
  ).join("");
  document.querySelectorAll("#levels button").forEach((b) =>
    b.addEventListener("click", () => loadLevel(Number(b.dataset.level))));
}

function journal(html) { $("journalText").innerHTML = html; }

// ---------- gameplay ----------
function loadLevel(level) {
  state.level = (level + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.mistakes = 0;
  state.lives = 3;
  state.seconds = 0;
  state.hints = 3;
  state.hintAt = null;
  state.wrongAt = null;
  state.finished = false;
  $("banner").classList.remove("show");
  journal(`<b>${scene().name}.</b> ${scene().diffs.length} things changed after the cat passed. ${state.mode === "time" ? "Beat the clock — wrong clicks cost a life." : "Click anything that changed."}`);
  render();
}

function guess(xPct, yPct, side, px, py) {
  if (state.finished) return;
  const hit = scene().diffs.findIndex((d, i) => {
    if (state.found.has(i)) return false;
    const p = diffPoint(scene(), d);
    return Math.hypot(p.x - xPct, (p.y - yPct) * 1.6) <= p.r;
  });
  if (hit >= 0) {
    state.found.add(hit);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + state.streak * 15 + (state.mode === "time" ? 50 : 0);
    state.score += gained;
    if (state.hintAt === hit) state.hintAt = null;
    sfx.found(state.streak);
    if (state.found.size === 4) sfx.meow();
    journal(`<b>Clue ${state.found.size}/${scene().diffs.length}:</b> ${scene().diffs[hit].clue} <b>+${gained}</b> · ${remaining()} still hiding.`);
    if (remaining() === 0) return levelClear();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    if (state.mode !== "zen") state.lives -= 1;
    state.wrongAt = { x: px, y: py, side, until: performance.now() + 650 };
    const panel = side === "L" ? $("panelL") : $("panelR");
    panel.classList.remove("shake"); void panel.offsetWidth; panel.classList.add("shake");
    sfx.wrong();
    journal(state.lives <= 0 && state.mode !== "zen"
      ? "Out of lives — the cat escapes this scene. Press N or pick the scene again to retry."
      : "Nothing changed there. The cat is laughing at you. <b>−25</b>");
    if (state.lives <= 0 && state.mode !== "zen") state.finished = true;
  }
  render();
}

function levelClear() {
  state.finished = true;
  state.solved.add(state.level);
  const timeBonus = state.mode === "time" ? Math.max(0, 600 - state.seconds * 4) : Math.max(0, 300 - state.seconds * 2);
  state.score += timeBonus;
  const stars = state.mistakes === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
  const allDone = state.solved.size === SCENES.length;
  sfx.levelClear(); sfx.meow();
  $("bannerStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("bannerTitle").textContent = allDone ? "🐾 The cat is caught!" : "Scene solved!";
  $("bannerText").innerHTML = allDone
    ? `All ${TOTAL_DIFFS} differences found across 8 scenes. Best streak ×${state.bestStreak}. Final score <b>${state.score}</b>. The fish, sadly, is gone.`
    : `${scene().name} cleared in ${fmtTime(state.seconds)} with ${state.mistakes} wrong click${state.mistakes === 1 ? "" : "s"}. Time bonus <b>+${timeBonus}</b>. The trail leads on…`;
  $("bannerBtn").textContent = allDone ? "Play again ↺" : "Follow the trail →";
  $("banner").classList.add("show");
  try {
    const best = Number(localStorage.getItem("warteg-best") || 0);
    if (state.score > best) localStorage.setItem("warteg-best", String(state.score));
  } catch { /* private mode */ }
  render();
}

function useHint() {
  if (state.finished) return;
  const open = scene().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  if (state.mode !== "zen" && state.hints <= 0) {
    journal("No hints left in this scene. Trust your eyes, detective.");
    return;
  }
  state.hints -= 1;
  state.hintAt = open[Math.floor(Math.random() * open.length)];
  state.score = Math.max(0, state.score - 40);
  sfx.hint();
  journal(`A paw-print glows… follow the dashed ring. <b>−40</b> · ${state.mode === "zen" ? "∞" : state.hints} hints left.`);
  render();
}

// ---------- input ----------
for (const [cv, side] of [[cvL, "L"], [cvR, "R"]]) {
  cv.addEventListener("click", (ev) => {
    const r = cv.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * W;
    const py = ((ev.clientY - r.top) / r.height) * H;
    guess((px / W) * 100, (py / H) * 62.5, side, px, py);
  });
}

document.addEventListener("keydown", (ev) => {
  const step = ev.shiftKey ? 1.2 : 3.2;
  if (ev.key.startsWith("Arrow")) {
    state.cursor.on = true;
    if (ev.key === "ArrowLeft") state.cursor.x = Math.max(2, state.cursor.x - step);
    if (ev.key === "ArrowRight") state.cursor.x = Math.min(98, state.cursor.x + step);
    if (ev.key === "ArrowUp") state.cursor.y = Math.max(2, state.cursor.y - step * 0.62);
    if (ev.key === "ArrowDown") state.cursor.y = Math.min(60, state.cursor.y + step * 0.62);
    ev.preventDefault(); render();
  } else if (ev.key === "Enter" || ev.key === " ") {
    state.cursor.on = true;
    guess(state.cursor.x, state.cursor.y, "L",
      (state.cursor.x / 100) * W, (state.cursor.y / 62.5) * H);
    ev.preventDefault();
  } else if (ev.key.toLowerCase() === "h") useHint();
  else if (ev.key.toLowerCase() === "n") loadLevel(state.level + 1);
  else if (/^[1-8]$/.test(ev.key)) loadLevel(Number(ev.key) - 1);
});

$("hintBtn").addEventListener("click", useHint);
$("soundBtn").addEventListener("click", () => {
  $("soundBtn").textContent = sfx.toggleMute() ? "🔇" : "🔊";
});
$("bannerBtn").addEventListener("click", () => {
  if (state.solved.size === SCENES.length) {
    state.solved.clear(); state.score = 0; state.bestStreak = 0;
    loadLevel(0);
  } else loadLevel(state.level + 1);
});
document.querySelectorAll("#modes button").forEach((b) =>
  b.addEventListener("click", () => {
    state.mode = b.dataset.mode;
    document.querySelectorAll("#modes button").forEach((x) =>
      x.classList.toggle("on", x === b));
    loadLevel(state.level);
  }));

setInterval(() => {
  if (!state.finished && !state.shot) { state.seconds += 1; $("timer").textContent = fmtTime(state.seconds); }
  if (state.hintAt !== null || (state.wrongAt && performance.now() < state.wrongAt.until)) render();
}, 250);

// ---------- screenshot presets (?shot=1..4) ----------
const params = new URLSearchParams(location.search);
const SHOTS = {
  1: { level: 0, found: [0, 2, 5], score: 385, streak: 3, seconds: 47, mode: "story",
       note: "<b>Clue 3/8:</b> A star blinked out over the stall. <b>+145</b> · 5 still hiding." },
  2: { level: 1, found: [0, 3, 5, 7], score: 940, streak: 4, seconds: 96, mode: "time",
       note: "<b>Clue 4/8:</b> A kite cut loose and drifted away. <b>+160</b> · 4 still hiding." },
  3: { level: 4, found: [0, 4], score: 1510, streak: 2, seconds: 63, mode: "story", hint: 2,
       note: "A paw-print glows… follow the dashed ring. <b>−40</b> · 2 hints left." },
  4: { level: 7, found: [1, 3, 5, 6, 7], score: 2680, streak: 5, seconds: 121, mode: "story",
       note: "<b>Clue 5/8:</b> The boat flag changed colour. <b>+175</b> · 3 still hiding. The cat is close." },
};
if (SHOTS[params.get("shot")]) {
  const s = SHOTS[params.get("shot")];
  state.shot = true;
  state.mode = s.mode;
  document.querySelectorAll("#modes button").forEach((x) =>
    x.classList.toggle("on", x.dataset.mode === s.mode));
  loadLevel(s.level);
  state.found = new Set(s.found);
  state.score = s.score; state.streak = s.streak; state.seconds = s.seconds;
  if (s.hint !== undefined) state.hintAt = s.hint;
  for (let i = 0; i < s.level; i++) state.solved.add(i);
  journal(s.note);
  render();
} else {
  loadLevel(0);
}
