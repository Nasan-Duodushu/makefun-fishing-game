// Lanternfall Deep — boot, fixed-step loop, phase-change sounds.

import { makeAudio } from "./audio.js";
import { makeInput } from "./input.js";
import { draw } from "./render.js";
import { seedFromUrl } from "./random.js";
import { stageShot } from "./shots.js";
import {
  beginCharge, buyUpgrade, hookAttempt, newGame, releaseCast, startNight, step,
} from "./world.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
let state = newGame(seedFromUrl());
const audio = makeAudio(state);
const staged = stageShot(state, params.get("shot"));

const input = makeInput({
  press() {
    audio.ensure();
    if (state.overlay) return;
    if (state.phase === "bite") { hookAttempt(state); audio.hook(); return; }
    if (state.phase === "over") return;
    beginCharge(state);
  },
  release() {
    if (state.phase === "aim" && state.charging) { releaseCast(state); audio.cast(); }
  },
  toggleShop() {
    if (state.phase === "title" || state.phase === "over") return;
    state.overlay = state.overlay === "shop" ? null : "shop";
  },
  toggleLog() {
    if (state.phase === "title") return;
    state.overlay = state.overlay === "log" ? null : "log";
  },
  togglePause() { state.paused = !state.paused; },
  toggleMute() { state.muted = !state.muted; },
  closeOverlay() { state.overlay = null; },
  buy(index) {
    if (state.overlay !== "shop") return;
    const before = state.coins;
    buyUpgrade(state, index);
    if (state.coins < before) audio.buy();
  },
  restartKey() {
    if (state.phase === "over") {
      const muted = state.muted;
      state = newGame(seedFromUrl());
      state.muted = muted;
      startNight(state);
    }
  },
});

let lastPhase = state.phase;
let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!staged) {
    acc += dt;
    const stepDt = 1 / 120;
    while (acc >= stepDt) {
      step(state, stepDt, input);
      acc -= stepDt;
    }
    if (state.phase !== lastPhase) {
      if (state.phase === "sink") audio.splash();
      if (state.phase === "bite") audio.bite();
      if (state.phase === "caught") audio.caught(state.lastCatch?.sp.id === "gilt");
      if (state.phase === "aim" && lastPhase === "reel") audio.lost();
      if (state.phase === "dayend" || state.phase === "over") {
        audio.dayEnd(state.dayEarned >= [170, 300, 450][state.dayIndex]);
      }
      lastPhase = state.phase;
    }
  }
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
