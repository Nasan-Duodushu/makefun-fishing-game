// Lanternfall Deep — game state and the pure step function.
// Phases: title -> aim -> cast -> sink -> bite -> reel -> caught,
// with shop/log overlays and a three-night campaign around them.

import { DAYS, SPECIES, UPGRADES, VIEW, WEATHER } from "./config.js";
import { makeRng } from "./random.js";

const ROD_TIP = { x: 268, y: 150 };
export { ROD_TIP };

function spawnFish(rng, day) {
  const fish = [];
  for (let i = 0; i < 20; i++) {
    const depth = Math.pow(rng.next(), 0.8);
    const pool = SPECIES.filter((s) => depth >= s.depth[0] - 0.06 && depth <= s.depth[1] + 0.06);
    const sp = weighted(rng, pool.length ? pool : SPECIES);
    fish.push({
      sp, depth,
      x: rng.range(330, 1220),
      y: depthY(depth) + rng.range(-16, 16),
      dir: rng.chance(0.5) ? 1 : -1,
      speed: rng.range(14, 42) * (sp.id === "gilt" ? 1.5 : 1),
      phase: rng.range(0, Math.PI * 2),
      size: rng.range(0.75, 1.35),
      mood: "cruise", // cruise | curious | nibble | hooked | flee
      interest: 0,
    });
  }
  return fish;
}

function weighted(rng, pool) {
  let total = 0;
  for (const s of pool) total += s.rarity;
  let roll = rng.next() * total;
  for (const s of pool) { roll -= s.rarity; if (roll <= 0) return s; }
  return pool[pool.length - 1];
}

export function depthY(depth) {
  return VIEW.surfaceY + 26 + depth * (VIEW.floorY - VIEW.surfaceY - 60);
}

export function newGame(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, t: 0,
    phase: "title", overlay: null, // null | "shop" | "log"
    dayIndex: 0, dayLeft: DAYS[0].seconds, dayEarned: 0,
    coins: 0, totalEarned: 0, catches: 0, escaped: 0, bestKg: 0,
    upgrades: { rod: 0, line: 0, lure: 0, basket: 0 },
    log: {}, // species id -> {count, bestKg, coins}
    fish: spawnFish(rng, 0),
    power: 0, charging: false, powerDir: 1,
    lure: null, hooked: null, biteTimer: 0, nibbler: null,
    tension: 0.5, reelProgress: 0, strain: 0,
    lastCatch: null, message: "", messageT: 0,
    combo: 0, paused: false, muted: false, over: false, won: false,
    splash: [], bubbles: [],
  };
  return state;
}

export function day(state) { return DAYS[state.dayIndex]; }
export function weather(state) { return WEATHER[day(state).weather]; }

function say(state, text) { state.message = text; state.messageT = 3.2; }

export function startNight(state) {
  state.phase = "aim";
  state.dayLeft = day(state).seconds;
  state.dayEarned = 0;
  state.fish = spawnFish(state.rng, state.dayIndex);
  state.lure = null; state.hooked = null; state.overlay = null;
  say(state, `Night ${state.dayIndex + 1}: ${day(state).name} — earn ${day(state).quota} coins.`);
}

export function beginCharge(state) {
  if (state.phase === "title") { startNight(state); return; }
  if (state.phase === "caught") { state.phase = "aim"; state.lastCatch = null; return; }
  if (state.phase === "dayend") { nextDay(state); return; }
  if (state.phase === "aim" && !state.overlay) {
    state.charging = true; state.power = 0; state.powerDir = 1;
  }
}

export function releaseCast(state) {
  if (!state.charging || state.phase !== "aim") return;
  state.charging = false;
  const reach = 430 + state.upgrades.rod * 130;
  const targetX = ROD_TIP.x + 130 + state.power * reach;
  state.lure = {
    x: ROD_TIP.x, y: ROD_TIP.y, vx: (targetX - ROD_TIP.x) * 1.55,
    vy: -330 - state.power * 130, flying: true, depth: 0,
  };
  state.phase = "cast";
}

export function hookAttempt(state) {
  if (state.phase !== "bite" || !state.nibbler) return;
  const f = state.nibbler;
  f.mood = "hooked";
  state.hooked = f;
  state.phase = "reel";
  state.tension = 0.45;
  state.reelProgress = 0.12;
  state.strain = 0;
  say(state, `Hooked a ${f.sp.name}! Hold and release to keep tension in the green.`);
}

function landCatch(state) {
  const f = state.hooked;
  const kg = state.rng.range(f.sp.kg[0], f.sp.kg[1]) * f.size;
  const mult = 1 + state.upgrades.basket * 0.15;
  const coins = Math.max(1, Math.round(kg * f.sp.value * mult));
  state.coins += coins;
  state.dayEarned += coins;
  state.totalEarned += coins;
  state.catches += 1;
  state.bestKg = Math.max(state.bestKg, kg);
  state.combo += 1;
  const entry = state.log[f.sp.id] || { count: 0, bestKg: 0, coins: 0 };
  entry.count += 1; entry.bestKg = Math.max(entry.bestKg, kg); entry.coins += coins;
  state.log[f.sp.id] = entry;
  state.lastCatch = { sp: f.sp, kg, coins, combo: state.combo };
  state.fish = state.fish.filter((x) => x !== f);
  state.fish.push(...spawnFish(state.rng, state.dayIndex).slice(0, 1));
  state.hooked = null; state.lure = null;
  state.phase = "caught";
  splash(state, ROD_TIP.x + 40, VIEW.surfaceY, 16);
}

function loseFish(state, why) {
  if (state.hooked) { state.hooked.mood = "flee"; state.hooked = null; }
  state.escaped += 1;
  state.combo = 0;
  state.lure = null;
  state.phase = "aim";
  say(state, why);
}

function splash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.splash.push({
      x: x + state.rng.range(-14, 14), y,
      vx: state.rng.range(-70, 70), vy: state.rng.range(-190, -60),
      life: state.rng.range(0.35, 0.8),
    });
  }
}

export function buyUpgrade(state, index) {
  const up = UPGRADES[index];
  if (!up) return;
  const level = state.upgrades[up.id];
  if (level >= up.costs.length) { say(state, `${up.name} is fully upgraded.`); return; }
  const cost = up.costs[level];
  if (state.coins < cost) { say(state, `Need ${cost} coins for ${up.name}.`); return; }
  state.coins -= cost;
  state.upgrades[up.id] = level + 1;
  say(state, `${up.name} upgraded to level ${level + 1}.`);
}

function nextDay(state) {
  if (state.dayIndex >= DAYS.length - 1) {
    state.phase = "over";
    state.won = state.dayEarned >= day(state).quota;
    state.over = true;
    return;
  }
  state.dayIndex += 1;
  startNight(state);
}

function endDay(state) {
  state.phase = "dayend";
  state.lure = null; state.hooked = null; state.charging = false;
  const met = state.dayEarned >= day(state).quota;
  say(state, met
    ? `Quota met: ${state.dayEarned} of ${day(state).quota} coins. The ledger glows.`
    : `Short of quota: ${state.dayEarned} of ${day(state).quota} coins. Tomorrow, deeper.`);
}

export function step(state, dt, input) {
  if (state.paused) return;
  state.t += dt;
  if (state.messageT > 0) state.messageT -= dt;
  for (const p of state.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  state.splash = state.splash.filter((p) => p.life > 0);
  if (state.rng.chance(dt * 6)) {
    state.bubbles.push({ x: state.rng.range(320, 1240), y: VIEW.floorY - 8, r: state.rng.range(1.5, 4), life: 6 });
  }
  for (const b of state.bubbles) { b.y -= 26 * dt; b.life -= dt; }
  state.bubbles = state.bubbles.filter((b) => b.life > 0 && b.y > VIEW.surfaceY + 8);

  const playing = ["aim", "cast", "sink", "bite", "reel", "caught"].includes(state.phase);
  if (playing && !state.overlay) {
    state.dayLeft -= dt;
    if (state.dayLeft <= 0) { state.dayLeft = 0; endDay(state); return; }
  }

  // Fish always swim; curiosity pulls them toward a sunken lure.
  const lure = state.lure;
  const attract = 150 + state.upgrades.lure * 75;
  for (const f of state.fish) {
    f.phase += dt * 3;
    if (f.mood === "hooked") continue;
    let tx = null, ty = null;
    if (lure && !lure.flying && state.phase === "sink") {
      const d = Math.hypot(f.x - lure.x, f.y - lure.y);
      if (d < attract && f.sp.id !== "boot") { tx = lure.x; ty = lure.y; f.mood = "curious"; }
      else if (f.mood === "curious") f.mood = "cruise";
    }
    if (tx !== null) {
      const d = Math.max(1, Math.hypot(tx - f.x, ty - f.y));
      const sp = f.speed * 2.1;
      f.x += ((tx - f.x) / d) * sp * dt;
      f.y += ((ty - f.y) / d) * sp * dt;
      f.dir = tx >= f.x ? 1 : -1;
      f.interest += dt * weather(state).bite;
      if (d < 34 && f.interest > 0.95 && state.phase === "sink") {
        state.nibbler = f; f.mood = "nibble";
        state.phase = "bite"; state.biteTimer = 0.85;
        say(state, "A bite! Press SPACE to hook it!");
      }
    } else {
      f.x += f.dir * f.speed * dt;
      f.y += Math.sin(f.phase) * 7 * dt;
      const home = depthY(f.depth);
      f.y += (home - f.y) * 0.25 * dt;
      if (f.x < 330) f.dir = 1;
      if (f.x > 1235) f.dir = -1;
      f.interest = Math.max(0, f.interest - dt * 0.4);
    }
  }

  if (state.charging && state.phase === "aim") {
    state.power += state.powerDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }

  if (state.phase === "cast" && lure) {
    lure.vy += 760 * dt;
    lure.x += lure.vx * dt;
    lure.y += lure.vy * dt;
    if (lure.y >= VIEW.surfaceY + 4 && lure.vy > 0) {
      lure.y = VIEW.surfaceY + 6;
      lure.flying = false;
      lure.depth = 0;
      state.phase = "sink";
      splash(state, lure.x, VIEW.surfaceY, 12);
      say(state, "Steer the lantern with A/D and W/S. Deeper means richer.");
    }
  }

  if ((state.phase === "sink" || state.phase === "bite") && lure) {
    const drift = weather(state).drift;
    lure.x += ((input.right ? 150 : 0) - (input.left ? 150 : 0) + drift) * dt;
    lure.y += ((input.down ? 120 : 0) - (input.up ? 120 : 0) + 34) * dt;
    lure.x = Math.max(320, Math.min(1245, lure.x));
    lure.y = Math.max(VIEW.surfaceY + 14, Math.min(VIEW.floorY - 12, lure.y));
    lure.depth = (lure.y - VIEW.surfaceY) / (VIEW.floorY - VIEW.surfaceY);
    if (input.recall) { state.lure = null; state.phase = "aim"; say(state, "Lantern reeled in empty."); }
  }

  if (state.phase === "bite") {
    state.biteTimer -= dt;
    if (state.biteTimer <= 0) {
      if (state.nibbler) state.nibbler.mood = "flee";
      state.nibbler = null;
      state.phase = "sink";
      say(state, "It spat the hook and vanished into the glow.");
    }
  }

  if (state.phase === "reel" && state.hooked) {
    const f = state.hooked;
    const surge = Math.sin(state.t * (1.6 + f.sp.strength)) * 0.5
      + Math.sin(state.t * 4.3 + f.phase) * 0.22;
    const holding = input.hold;
    state.tension += ((holding ? 0.55 : -0.42) + surge * f.sp.strength * 0.55) * dt;
    state.tension = Math.max(0, Math.min(1.08, state.tension));
    const band = 0.17 + state.upgrades.line * 0.045;
    const inGreen = Math.abs(state.tension - 0.55) < band;
    if (inGreen) {
      state.reelProgress += dt * (holding ? 0.115 : 0.05);
      state.strain = Math.max(0, state.strain - dt * 0.8);
    } else if (state.tension > 0.55 + band) {
      state.strain += dt * 0.55;
      state.reelProgress -= dt * 0.03;
    } else {
      state.reelProgress -= dt * 0.09;
      state.strain = Math.max(0, state.strain - dt * 0.4);
    }
    // The fish is dragged toward the pier as progress grows.
    const anchorX = ROD_TIP.x + 90, anchorY = VIEW.surfaceY + 40;
    f.x += (anchorX - f.x) * dt * (0.25 + state.reelProgress * 0.8);
    f.y += (anchorY - f.y) * dt * (0.2 + state.reelProgress * 0.7);
    f.dir = -1;
    if (lure) { lure.x = f.x - 26; lure.y = f.y; }
    if (state.strain >= 1) loseFish(state, "The line sang, then snapped. It got away.");
    else if (state.reelProgress <= 0) loseFish(state, "Slack line — the fish shook free.");
    else if (state.reelProgress >= 1) landCatch(state);
  }
}
