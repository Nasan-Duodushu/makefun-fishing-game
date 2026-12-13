// Lanternfall Deep — canvas painting. Everything is drawn with
// paths and gradients; no image assets, no network.

import { DAYS, PALETTE, SPECIES, UPGRADES, VIEW } from "./config.js";
import { ROD_TIP, day, weather } from "./world.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = "left", weight = "") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

function sky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.surfaceY);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.72, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.surfaceY);
  // stars, fixed pattern
  ctx.fillStyle = "rgba(255,246,220,.85)";
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % VIEW.w, y = (i * 67) % 170;
    const tw = 0.5 + 0.5 * Math.sin(state.t * 2 + i);
    ctx.globalAlpha = 0.35 + tw * 0.6;
    ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.4, i % 7 === 0 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;
  // moon
  const mx = 1090, my = 74;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  halo.addColorStop(0, "rgba(255,240,200,.55)");
  halo.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 95, my - 95, 190, 190);
  ctx.fillStyle = "#fdf3d0";
  ctx.beginPath(); ctx.arc(mx, my, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(214,192,150,.5)";
  ctx.beginPath(); ctx.arc(mx - 10, my - 6, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 12, my + 12, 4.5, 0, Math.PI * 2); ctx.fill();
  if (day(state).weather === "rain") {
    ctx.strokeStyle = "rgba(200,225,255,.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = ((i * 211 + state.t * 260) % (VIEW.w + 80)) - 40;
      const y = (i * 97 + state.t * 520) % VIEW.surfaceY;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
  }
}

function water(ctx, state) {
  const g = ctx.createLinearGradient(0, VIEW.surfaceY, 0, VIEW.h);
  g.addColorStop(0, PALETTE.waterTop);
  g.addColorStop(0.45, PALETTE.waterMid);
  g.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.surfaceY, VIEW.w, VIEW.h - VIEW.surfaceY);
  // moon glitter path
  ctx.fillStyle = "rgba(255,240,200,.09)";
  for (let i = 0; i < 26; i++) {
    const y = VIEW.surfaceY + 10 + i * 13;
    const w = 18 + i * 2.2 + Math.sin(state.t * 2.4 + i * 1.7) * 10;
    ctx.fillRect(1090 - w / 2, y, w, 3);
  }
  // god rays
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = "#bfe8ef";
  for (let i = 0; i < 5; i++) {
    const x = 430 + i * 190 + Math.sin(state.t * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.surfaceY);
    ctx.lineTo(x + 54, VIEW.surfaceY);
    ctx.lineTo(x + 150, VIEW.floorY);
    ctx.lineTo(x + 30, VIEW.floorY);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // surface wave line
  ctx.strokeStyle = "rgba(220,245,248,.8)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 16) {
    const y = VIEW.surfaceY + Math.sin(x * 0.022 + state.t * 2.2) * 3.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // trench floor, rocks, kelp, coral glow
  ctx.fillStyle = "#0a2536";
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  for (let x = 0; x <= VIEW.w; x += 80) {
    ctx.lineTo(x, VIEW.floorY + 18 + Math.sin(x * 0.011 + 2) * 16);
  }
  ctx.lineTo(VIEW.w, VIEW.h);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const x = 350 + i * 68, sway = Math.sin(state.t * 1.3 + i * 2.1) * 9;
    ctx.strokeStyle = i % 3 ? PALETTE.kelp : "#3f9a72";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.floorY + 26);
    ctx.quadraticCurveTo(x + sway, VIEW.floorY - 40, x + sway * 1.7, VIEW.floorY - 92 - (i % 4) * 16);
    ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const x = 330 + (i * 149) % 920, y = VIEW.floorY + 22 + (i * 37) % 26;
    ctx.fillStyle = i % 4 === 0 ? "#e07856" : "#7fd4c1";
    ctx.globalAlpha = 0.55 + 0.4 * Math.sin(state.t * 2 + i);
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // bubbles
  ctx.strokeStyle = "rgba(210,240,248,.55)";
  ctx.lineWidth = 1.2;
  for (const b of state.bubbles) {
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
  }
}

function cliffAndPier(ctx, state) {
  // cliff
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h); ctx.lineTo(0, 150);
  ctx.quadraticCurveTo(90, 118, 168, 168);
  ctx.quadraticCurveTo(225, 205, 238, 300);
  ctx.quadraticCurveTo(250, 520, 292, VIEW.h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.07)";
  ctx.beginPath();
  ctx.moveTo(0, 150); ctx.quadraticCurveTo(90, 118, 168, 168);
  ctx.lineTo(150, 210); ctx.quadraticCurveTo(80, 168, 0, 196);
  ctx.closePath(); ctx.fill();
  // lighthouse
  ctx.fillStyle = "#f3e6cf";
  ctx.fillRect(58, 96, 40, 70);
  ctx.fillStyle = "#c4553b";
  ctx.fillRect(58, 112, 40, 15); ctx.fillRect(58, 140, 40, 15);
  ctx.fillStyle = "#26333d";
  ctx.beginPath(); ctx.moveTo(50, 98); ctx.lineTo(78, 76); ctx.lineTo(106, 98); ctx.closePath(); ctx.fill();
  const lampGlow = ctx.createRadialGradient(78, 104, 2, 78, 104, 110);
  lampGlow.addColorStop(0, "rgba(255,214,120,.8)");
  lampGlow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(-40, -10, 240, 220);
  ctx.fillStyle = "#ffd678";
  ctx.fillRect(68, 97, 20, 14);
  // pier planks
  ctx.fillStyle = "#7a5638";
  ctx.fillRect(150, 196, 210, 12);
  ctx.fillStyle = "#5f4129";
  for (let x = 158; x < 356; x += 26) ctx.fillRect(x, 196, 3, 12);
  ctx.fillRect(196, 208, 10, 74); ctx.fillRect(322, 208, 10, 88);
  // hanging lanterns on the pier
  for (const lx of [196, 282, 348]) {
    ctx.strokeStyle = "rgba(20,30,38,.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, 208); ctx.lineTo(lx, 228); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, 240, 2, lx, 240, 44);
    glow.addColorStop(0, "rgba(255,196,96,.75)");
    glow.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = glow; ctx.fillRect(lx - 46, 194, 92, 92);
    ctx.fillStyle = "#ffb84d";
    rr(ctx, lx - 7, 229, 14, 20, 5); ctx.fill();
    ctx.strokeStyle = "#8a5a24"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // fisher: coat, hat, rod
  const fx = 238, fy = 196;
  ctx.strokeStyle = "#26333d"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(fx, fy - 34); ctx.lineTo(fx - 4, fy - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx, fy - 34); ctx.lineTo(fx + 13, fy - 3); ctx.stroke();
  ctx.fillStyle = "#31586e";
  rr(ctx, fx - 13, fy - 78, 27, 48, 9); ctx.fill();
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath(); ctx.arc(fx + 1, fy - 90, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d9a441";
  ctx.beginPath(); ctx.ellipse(fx + 1, fy - 99, 19, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(fx - 9, fy - 112, 20, 13);
  // rod, bent by tension
  const bend = state.phase === "reel" ? state.tension * 34 : state.charging ? state.power * 16 : 4;
  ctx.strokeStyle = "#4c3323"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fx + 10, fy - 62);
  ctx.quadraticCurveTo(ROD_TIP.x - 24, ROD_TIP.y - 12 + bend * 0.4, ROD_TIP.x, ROD_TIP.y + bend);
  ctx.stroke();
  ctx.strokeStyle = "#26333d"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(fx + 8, fy - 66); ctx.lineTo(fx + 26, fy - 52); ctx.stroke();
  // basket
  ctx.fillStyle = "#a87948";
  ctx.beginPath();
  ctx.moveTo(168, 196); ctx.lineTo(176, 168); ctx.lineTo(212, 168); ctx.lineTo(220, 196);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7a5638"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(172 + i * 2, 176 + i * 6); ctx.lineTo(216 - i * 2, 176 + i * 6); ctx.stroke();
  }
  if (state.catches > 0) {
    ctx.fillStyle = "#9fb7ad";
    ctx.beginPath(); ctx.ellipse(194, 166, 17, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawFish(ctx, f, t, scale = 1) {
  const sp = f.sp;
  const len = 46 * f.size * scale * (sp.id === "oar" ? 1.7 : sp.id === "ray" ? 1.25 : 1);
  const hgt = len * (sp.id === "ray" ? 0.30 : sp.id === "oar" ? 0.20 : 0.42);
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.dir, 1);
  const wig = Math.sin(t * 6 + f.phase) * 0.16;
  if (sp.pattern === "boot") {
    ctx.fillStyle = sp.body;
    rr(ctx, -len * 0.28, -hgt * 0.9, len * 0.42, hgt * 1.5, 6); ctx.fill();
    rr(ctx, -len * 0.28, hgt * 0.35, len * 0.85, hgt * 0.55, 7); ctx.fill();
    ctx.fillStyle = sp.fin;
    ctx.fillRect(-len * 0.28, hgt * 0.78, len * 0.85, 5);
    ctx.restore();
    return;
  }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.72, -hgt * (0.75 + wig));
  ctx.lineTo(-len * 0.64, 0);
  ctx.lineTo(-len * 0.72, hgt * (0.75 - wig));
  ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -hgt, 0, hgt);
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt, -len * 0.30, -hgt * 0.55);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.30, hgt * 0.55);
  ctx.quadraticCurveTo(len * 0.18, hgt, len * 0.52, 0);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.10, -hgt * 0.78);
  ctx.quadraticCurveTo(-len * 0.08, -hgt * 1.35, -len * 0.26, -hgt * 0.55);
  ctx.closePath(); ctx.fill();
  // patterns
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt, -len * 0.30, -hgt * 0.55);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.30, hgt * 0.55);
  ctx.quadraticCurveTo(len * 0.18, hgt, len * 0.52, 0);
  ctx.clip();
  if (sp.pattern === "band" || sp.pattern === "stripe") {
    ctx.fillStyle = "rgba(255,255,255,.35)";
    for (let i = 0; i < 3; i++) ctx.fillRect(-len * 0.22 + i * len * 0.2, -hgt, len * 0.07, hgt * 2);
  } else if (sp.pattern === "spot" || sp.pattern === "scale") {
    ctx.fillStyle = "rgba(20,40,30,.28)";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.3 + (i % 3) * len * 0.26, -hgt * 0.4 + Math.floor(i / 3) * hgt * 0.4, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "diamond" || sp.pattern === "moon") {
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -hgt * 0.55); ctx.lineTo(len * 0.16, 0); ctx.lineTo(0, hgt * 0.55); ctx.lineTo(-len * 0.16, 0);
    ctx.closePath(); ctx.stroke();
  } else if (sp.pattern === "wave" || sp.pattern === "ribbon") {
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = -len * 0.4; x < len * 0.45; x += 6) {
      const y = Math.sin(x * 0.16 + t * 3) * hgt * 0.3;
      if (x === -len * 0.4) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  if (sp.pattern === "whisker") {
    ctx.strokeStyle = sp.belly; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(len * 0.46, 3); ctx.quadraticCurveTo(len * 0.72, 10, len * 0.8, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(len * 0.46, -3); ctx.quadraticCurveTo(len * 0.72, -8, len * 0.82, -16); ctx.stroke();
  }
  if (sp.pattern === "glow" || sp.id === "gilt") {
    const lx = len * 0.62, ly = -hgt * 1.15;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 34);
    glow.addColorStop(0, "rgba(255,220,140,.95)");
    glow.addColorStop(1, "rgba(255,220,140,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 36, ly - 36, 72, 72);
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(len * 0.3, -hgt * 0.7); ctx.quadraticCurveTo(len * 0.55, -hgt * 1.3, lx, ly); ctx.stroke();
    ctx.fillStyle = "#ffe28a";
    ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // eye + mouth
  ctx.fillStyle = "#12242e";
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.22, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(len * 0.37, -hgt * 0.3, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(18,36,46,.55)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(len * 0.47, hgt * 0.12, 4.5, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function lineAndLure(ctx, state) {
  const lure = state.lure;
  if (!lure) return;
  const bend = state.phase === "reel" ? state.tension * 34 : 4;
  ctx.strokeStyle = "rgba(253,246,227,.85)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(ROD_TIP.x, ROD_TIP.y + bend);
  const sag = lure.flying ? 8 : 46;
  ctx.quadraticCurveTo((ROD_TIP.x + lure.x) / 2, Math.min(lure.y, ROD_TIP.y) + sag, lure.x, lure.y);
  ctx.stroke();
  // lantern lure
  const glowR = 46 + state.upgrades.lure * 22;
  const glow = ctx.createRadialGradient(lure.x, lure.y, 2, lure.x, lure.y, glowR);
  glow.addColorStop(0, "rgba(255,205,110,.85)");
  glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(lure.x - glowR, lure.y - glowR, glowR * 2, glowR * 2);
  ctx.fillStyle = "#ffb84d";
  rr(ctx, lure.x - 7, lure.y - 10, 14, 20, 6); ctx.fill();
  ctx.strokeStyle = "#8a5a24"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lure.x - 7, lure.y); ctx.lineTo(lure.x + 7, lure.y); ctx.stroke();
  if (state.phase === "bite") {
    const bob = Math.sin(state.t * 18) * 4;
    text(ctx, "!", lure.x, lure.y - 44 + bob, 44, "#ffd678", "center", "bold");
    // bite window ring
    ctx.strokeStyle = "#ffd678"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(lure.x, lure.y, 26, -Math.PI / 2, -Math.PI / 2 + (state.biteTimer / 0.85) * Math.PI * 2);
    ctx.stroke();
  }
}

function hud(ctx, state) {
  ctx.fillStyle = "rgba(10,28,40,.78)";
  rr(ctx, 18, 14, 760, 56, 14); ctx.fill();
  ctx.strokeStyle = "rgba(217,164,65,.65)"; ctx.lineWidth = 1.6; ctx.stroke();
  const d = day(state);
  const mins = Math.floor(Math.max(0, state.dayLeft) / 60);
  const secs = Math.floor(Math.max(0, state.dayLeft) % 60);
  text(ctx, `Night ${state.dayIndex + 1}/3 · ${d.name}`, 36, 33, 19, PALETTE.paper, "left", "bold");
  text(ctx, `${weather(state).label} · ${mins}:${String(secs).padStart(2, "0")} left`, 36, 56, 15, "#bcd6dd");
  text(ctx, `Quota ${state.dayEarned}/${d.quota}`, 330, 33, 19, state.dayEarned >= d.quota ? "#9fe6b8" : PALETTE.paper, "left", "bold");
  // quota bar
  ctx.fillStyle = "rgba(255,255,255,.18)";
  rr(ctx, 330, 48, 190, 10, 5); ctx.fill();
  ctx.fillStyle = "#d9a441";
  rr(ctx, 330, 48, 190 * Math.min(1, state.dayEarned / d.quota), 10, 5); ctx.fill();
  text(ctx, `Coins ${state.coins}`, 556, 33, 19, "#ffd678", "left", "bold");
  text(ctx, `Caught ${state.catches} · best ${state.bestKg.toFixed(1)} kg`, 556, 56, 15, "#bcd6dd");
  ctx.fillStyle = "rgba(10,28,40,.78)";
  rr(ctx, 946, 14, 316, 56, 14); ctx.fill();
  ctx.strokeStyle = "rgba(217,164,65,.65)"; ctx.stroke();
  text(ctx, "SPACE hold/release · A/D W/S steer", 964, 33, 15.5, PALETTE.paper);
  text(ctx, "B shop · L log · P pause · M mute", 964, 56, 15.5, "#bcd6dd");
  if (state.messageT > 0 && state.message) {
    ctx.fillStyle = "rgba(10,28,40,.82)";
    const w = Math.min(900, 40 + state.message.length * 9.2);
    rr(ctx, (VIEW.w - w) / 2, 82, w, 40, 12); ctx.fill();
    text(ctx, state.message, VIEW.w / 2, 102, 18, PALETTE.paper, "center");
  }
}

function meters(ctx, state) {
  if (state.phase === "aim") {
    const x = 430, y = 712, w = 420;
    ctx.fillStyle = "rgba(10,28,40,.8)";
    rr(ctx, x - 18, y - 34, w + 36, 74, 14); ctx.fill();
    text(ctx, state.charging ? "Release to cast — farther reaches deeper fish" : "Hold SPACE (or mouse) to charge your cast", x + w / 2, y - 14, 17, PALETTE.paper, "center");
    ctx.fillStyle = "rgba(255,255,255,.16)";
    rr(ctx, x, y + 2, w, 16, 8); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#7fd4c1"); g.addColorStop(0.65, "#ffd678"); g.addColorStop(1, "#e07856");
    ctx.fillStyle = g;
    if (state.power > 0) { rr(ctx, x, y + 2, w * state.power, 16, 8); ctx.fill(); }
  }
  if (state.phase === "reel" && state.hooked) {
    const x = 430, y = 700, w = 420;
    ctx.fillStyle = "rgba(10,28,40,.85)";
    rr(ctx, x - 18, y - 58, w + 36, 108, 14); ctx.fill();
    text(ctx, `${state.hooked.sp.name} — keep the needle in the green`, x + w / 2, y - 38, 18, PALETTE.paper, "center", "bold");
    const band = 0.17 + state.upgrades.line * 0.045;
    ctx.fillStyle = "rgba(224,120,86,.75)";
    rr(ctx, x, y - 18, w, 18, 8); ctx.fill();
    ctx.fillStyle = "#69c98a";
    ctx.fillRect(x + w * (0.55 - band), y - 18, w * band * 2, 18);
    ctx.fillStyle = "#fdf6e3";
    const nx = x + w * Math.min(1, state.tension);
    ctx.beginPath();
    ctx.moveTo(nx, y - 19); ctx.lineTo(nx - 7, y - 29); ctx.lineTo(nx + 7, y - 29);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 2, y - 20, 4, 22);
    text(ctx, "Reel progress", x, y + 22, 15, "#bcd6dd");
    ctx.fillStyle = "rgba(255,255,255,.16)";
    rr(ctx, x + 118, y + 14, w - 118, 13, 6); ctx.fill();
    ctx.fillStyle = "#7fd4c1";
    rr(ctx, x + 118, y + 14, (w - 118) * Math.max(0, Math.min(1, state.reelProgress)), 13, 6); ctx.fill();
    if (state.strain > 0.05) {
      text(ctx, "Line straining!", x + w, y + 22, 15, "#ff9d7a", "right", "bold");
    }
  }
  if (state.phase === "sink" && state.lure) {
    const depthM = Math.round(state.lure.depth * 42);
    ctx.fillStyle = "rgba(10,28,40,.75)";
    rr(ctx, 1052, 648, 196, 62, 12); ctx.fill();
    text(ctx, `Lantern depth ${depthM} m`, 1150, 670, 17, PALETTE.paper, "center", "bold");
    text(ctx, "R recall · deeper = richer", 1150, 693, 14, "#bcd6dd", "center");
  }
}

function caughtCard(ctx, state) {
  if (state.phase !== "caught" || !state.lastCatch) return;
  const c = state.lastCatch;
  ctx.fillStyle = "rgba(10,28,40,.88)";
  rr(ctx, 400, 250, 480, 250, 20); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, "Caught!", 640, 288, 34, "#ffd678", "center", "bold");
  drawFish(ctx, { sp: c.sp, x: 640, y: 356, dir: 1, size: 1.5, phase: 0 }, state.t, 1.25);
  text(ctx, `${c.sp.name} · ${c.kg.toFixed(2)} kg · +${c.coins} coins`, 640, 424, 21, PALETTE.paper, "center", "bold");
  text(ctx, c.sp.note, 640, 452, 16, "#bcd6dd", "center");
  text(ctx, c.combo > 1 ? `${c.combo} in a row! SPACE to cast again` : "SPACE to cast again", 640, 480, 16, "#9fe6b8", "center");
}

function panel(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(6,18,28,.55)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = "rgba(13,34,48,.96)";
  rr(ctx, 250, 92, 780, 616, 22); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, title, 640, 140, 36, "#ffd678", "center", "bold");
  text(ctx, subtitle, 640, 176, 17, "#bcd6dd", "center");
}

function shopPanel(ctx, state) {
  panel(ctx, "The Lantern Shop", `Coins ${state.coins} · press 1–4 to buy · B or Esc to close`);
  UPGRADES.forEach((up, i) => {
    const y = 232 + i * 108;
    const level = state.upgrades[up.id];
    const maxed = level >= up.costs.length;
    ctx.fillStyle = "rgba(255,255,255,.06)";
    rr(ctx, 300, y, 680, 92, 14); ctx.fill();
    text(ctx, `${up.key}  ${up.name}`, 330, y + 28, 23, PALETTE.paper, "left", "bold");
    text(ctx, up.blurb, 330, y + 60, 16, "#bcd6dd");
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < level ? "#ffd678" : "rgba(255,255,255,.2)";
      ctx.beginPath(); ctx.arc(760 + p * 30, y + 30, 10, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, maxed ? "MAX" : `${up.costs[level]} coins`, 950, y + 64, 19,
      !maxed && state.coins >= up.costs[level] ? "#9fe6b8" : "#ff9d7a", "right", "bold");
  });
}

function logPanel(ctx, state) {
  const found = SPECIES.filter((s) => state.log[s.id]).length;
  panel(ctx, "The Tide Ledger", `${found} of ${SPECIES.length} species · ${state.catches} caught · ${state.totalEarned} coins earned · L or Esc to close`);
  SPECIES.forEach((sp, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 292 + col * 368, y = 216 + row * 78;
    const entry = state.log[sp.id];
    ctx.fillStyle = "rgba(255,255,255,.06)";
    rr(ctx, x, y, 348, 66, 12); ctx.fill();
    if (entry) {
      drawFish(ctx, { sp, x: x + 52, y: y + 33, dir: 1, size: 0.72, phase: i }, state.t);
      text(ctx, sp.name, x + 104, y + 22, 18, PALETTE.paper, "left", "bold");
      text(ctx, `×${entry.count} · best ${entry.bestKg.toFixed(2)} kg · ${entry.coins} coins`, x + 104, y + 46, 14.5, "#bcd6dd");
    } else {
      text(ctx, "? ? ?", x + 52, y + 33, 22, "#5f7f8c", "center", "bold");
      text(ctx, "Not yet in the ledger", x + 104, y + 33, 16, "#7d99a6");
    }
  });
}

function titleScreen(ctx, state) {
  ctx.fillStyle = "rgba(6,18,28,.42)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, "LANTERNFALL DEEP", 640, 300, 72, "#fdf6e3", "center", "bold");
  text(ctx, "Three nights over a glowing trench. Cast a lantern, read the depths,", 640, 356, 21, "#d7e8ec", "center");
  text(ctx, "land what rises — and fill the tide ledger before dawn.", 640, 386, 21, "#d7e8ec", "center");
  ctx.fillStyle = "rgba(10,28,40,.85)";
  rr(ctx, 390, 424, 500, 150, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "Hold SPACE to charge · release to cast", 640, 456, 19, PALETTE.paper, "center");
  text(ctx, "A/D + W/S steer the sinking lantern", 640, 488, 19, PALETTE.paper, "center");
  text(ctx, "SPACE on the bite · hold/release to reel", 640, 520, 19, PALETTE.paper, "center");
  text(ctx, "B shop · L ledger · quotas grow each night", 640, 552, 19, PALETTE.paper, "center");
  const pulse = 0.65 + 0.35 * Math.sin(state.t * 3.4);
  ctx.globalAlpha = pulse;
  text(ctx, "Press SPACE to begin Night 1", 640, 632, 26, "#ffd678", "center", "bold");
  ctx.globalAlpha = 1;
}

function dayEnd(ctx, state) {
  const d = day(state);
  const met = state.dayEarned >= d.quota;
  ctx.fillStyle = "rgba(6,18,28,.55)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = "rgba(13,34,48,.96)";
  rr(ctx, 360, 210, 560, 330, 22); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.4; ctx.stroke();
  if (state.phase === "over") {
    text(ctx, state.won ? "The Ledger Glows" : "Dawn, Short of Gold", 640, 282, 40, "#ffd678", "center", "bold");
    text(ctx, state.won
      ? "Three quotas met. The trench keeps your name in light."
      : "The final quota slipped into deep water. The lanterns remain lit.", 640, 336, 18, PALETTE.paper, "center");
  } else {
    text(ctx, `Night ${state.dayIndex + 1} Complete`, 640, 282, 40, "#ffd678", "center", "bold");
    text(ctx, met ? "Quota met — the shopkeeper nods approval." : "Short of quota — tomorrow the fish owe you.", 640, 336, 18, PALETTE.paper, "center");
  }
  text(ctx, `Earned tonight ${state.dayEarned} / ${d.quota} coins`, 640, 386, 21, PALETTE.paper, "center", "bold");
  text(ctx, `Caught ${state.catches} · escaped ${state.escaped} · best ${state.bestKg.toFixed(2)} kg`, 640, 424, 18, "#bcd6dd", "center");
  text(ctx, `Coins in purse ${state.coins} · total earned ${state.totalEarned}`, 640, 456, 18, "#bcd6dd", "center");
  text(ctx, state.phase === "over" ? "Press R to fish again" : "SPACE for the next night · B to shop first", 640, 500, 19, "#9fe6b8", "center", "bold");
}

export function draw(ctx, state) {
  sky(ctx, state);
  water(ctx, state);
  // depth zone labels
  ctx.fillStyle = "rgba(220,245,248,.4)";
  ctx.font = "14px Georgia, serif";
  ctx.textAlign = "right";
  for (const [label, depth] of [["shallows", 0.12], ["kelp beds", 0.42], ["the glow", 0.72], ["trench floor", 0.95]]) {
    const y = VIEW.surfaceY + 26 + depth * (VIEW.floorY - VIEW.surfaceY - 60);
    ctx.fillText(label, 1264, y);
  }
  const sorted = [...state.fish].sort((a, b) => a.depth - b.depth);
  for (const f of sorted) drawFish(ctx, f, state.t);
  cliffAndPier(ctx, state);
  lineAndLure(ctx, state);
  // splash particles
  ctx.fillStyle = "rgba(220,245,248,.9)";
  for (const p of state.splash) {
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  hud(ctx, state);
  meters(ctx, state);
  caughtCard(ctx, state);
  if (state.overlay === "shop") shopPanel(ctx, state);
  if (state.overlay === "log") logPanel(ctx, state);
  if (state.phase === "title") titleScreen(ctx, state);
  if (state.phase === "dayend" || state.phase === "over") dayEnd(ctx, state);
  if (state.paused) {
    ctx.fillStyle = "rgba(6,18,28,.55)";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, "Paused — P to resume", 640, 400, 38, PALETTE.paper, "center", "bold");
  }
}
