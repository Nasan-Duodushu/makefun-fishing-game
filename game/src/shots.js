// Deterministic screenshot staging: ?shot=play|start|log&seed=N
// Poses real game state (no compositing) and flags window.__shotReady.

import { SPECIES, VIEW } from "./config.js";
import { depthY, startNight } from "./world.js";

export function stageShot(state, shot) {
  if (!shot) return false;
  state.t = 12.4;
  if (shot === "start") {
    state.phase = "title";
  } else if (shot === "play") {
    startNight(state);
    state.dayLeft = 96;
    state.dayEarned = 38;
    state.coins = 64;
    state.catches = 5;
    state.bestKg = 3.42;
    // A lanternfish mid-fight, line taut to the pier.
    const hero = state.fish.find((f) => f.sp.id === "lantern") || state.fish[0];
    hero.sp = SPECIES.find((s) => s.id === "lantern");
    hero.x = 760; hero.y = depthY(0.66); hero.dir = -1; hero.size = 1.45;
    hero.mood = "hooked";
    state.hooked = hero;
    state.phase = "reel";
    state.tension = 0.58;
    state.reelProgress = 0.46;
    state.lure = { x: hero.x - 34, y: hero.y, vx: 0, vy: 0, flying: false, depth: 0.66 };
    state.message = "Hooked a Lanternfish! Hold and release to keep tension in the green.";
    state.messageT = 99;
    // Curious onlookers near the glow.
    state.fish.slice(1, 5).forEach((f, i) => {
      f.x = 620 + i * 130;
      f.y = depthY(0.5 + i * 0.09);
      f.dir = i % 2 ? -1 : 1;
    });
  } else if (shot === "log") {
    startNight(state);
    state.dayLeft = 71;
    state.dayEarned = 84;
    state.coins = 132;
    state.catches = 11;
    state.bestKg = 5.18;
    state.totalEarned = 246;
    state.upgrades = { rod: 1, line: 1, lure: 2, basket: 1 };
    const seedLog = [
      ["sprat", 3, 0.62, 18], ["mullet", 2, 1.74, 34], ["bream", 2, 2.41, 58],
      ["pike", 1, 3.18, 60], ["eel", 1, 2.05, 53], ["catfish", 1, 5.18, 124],
      ["lantern", 1, 1.36, 65],
    ];
    for (const [id, count, bestKg, coins] of seedLog) {
      state.log[id] = { count, bestKg, coins };
    }
    state.phase = "aim";
    state.overlay = "log";
  }
  // settle bubbles for a lively frame
  for (let i = 0; i < 26; i++) {
    state.bubbles.push({
      x: 360 + ((i * 173) % 860),
      y: VIEW.surfaceY + 40 + ((i * 97) % 430),
      r: 1.6 + (i % 4), life: 9,
    });
  }
  window.__shotReady = true;
  return true;
}
