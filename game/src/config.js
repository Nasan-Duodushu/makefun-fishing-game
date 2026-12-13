// Lanternfall Deep — tuning, species and shop data.
// A night fishery over a glowing trench: the deeper the lantern lure
// sinks, the stranger and richer the fish that rise to it.

export const VIEW = { w: 1280, h: 800, surfaceY: 238, floorY: 756 };

export const DAYS = [
  { name: "First Lantern", quota: 170, seconds: 150, weather: "calm" },
  { name: "Breeze over the Trench", quota: 300, seconds: 150, weather: "breeze" },
  { name: "Rain of Small Stars", quota: 450, seconds: 165, weather: "rain" },
];

// depth: 0 = just under the surface, 1 = the trench floor.
// value is coins per kilo, strength drives the reel fight.
export const SPECIES = [
  { id: "sprat", name: "Candle Sprat", depth: [0.02, 0.30], kg: [0.2, 0.7], value: 9,
    strength: 0.25, rarity: 1.0, body: "#f2c96b", fin: "#d98e3a", belly: "#fff3d6",
    pattern: "stripe", note: "Follows lantern light like a moth with fins." },
  { id: "mullet", name: "Harbour Mullet", depth: [0.05, 0.38], kg: [0.6, 1.8], value: 11,
    strength: 0.4, rarity: 0.9, body: "#9fb7ad", fin: "#5f7f74", belly: "#e8f0e9",
    pattern: "scale", note: "Tastes faintly of rain and good decisions." },
  { id: "bream", name: "Copper Bream", depth: [0.18, 0.48], kg: [0.8, 2.6], value: 16,
    strength: 0.55, rarity: 0.75, body: "#c97b4a", fin: "#8f4f2c", belly: "#f6d9b8",
    pattern: "band", note: "Its scales ring softly against the basket." },
  { id: "pike", name: "Reed Pike", depth: [0.22, 0.52], kg: [1.2, 3.8], value: 19,
    strength: 0.8, rarity: 0.55, body: "#6d8f57", fin: "#435c33", belly: "#e6ecca",
    pattern: "spot", note: "Ambushes from the kelp, grinning with needle teeth." },
  { id: "eel", name: "Velvet Eel", depth: [0.38, 0.68], kg: [0.9, 3.0], value: 26,
    strength: 0.7, rarity: 0.5, body: "#4a4e7a", fin: "#2e3157", belly: "#b9bce0",
    pattern: "wave", note: "Ties itself in a knot when startled. Unties for supper." },
  { id: "catfish", name: "Bell Catfish", depth: [0.45, 0.75], kg: [2.0, 6.5], value: 24,
    strength: 1.0, rarity: 0.45, body: "#7a6a58", fin: "#52463a", belly: "#e3d5bd",
    pattern: "whisker", note: "Its whiskers chime against sunken bells." },
  { id: "ray", name: "Paper Ray", depth: [0.50, 0.82], kg: [2.5, 7.0], value: 32,
    strength: 1.1, rarity: 0.34, body: "#a8c3cf", fin: "#6d8fa3", belly: "#eef6f8",
    pattern: "diamond", note: "Folds itself flat to slip through the rocks." },
  { id: "lantern", name: "Lanternfish", depth: [0.62, 0.92], kg: [0.7, 2.2], value: 48,
    strength: 0.85, rarity: 0.3, body: "#3c5a78", fin: "#27405a", belly: "#cfe6ef",
    pattern: "glow", note: "Carries its own small moon. Handle gently." },
  { id: "oar", name: "Ribbon Oarfish", depth: [0.70, 0.98], kg: [3.5, 9.5], value: 44,
    strength: 1.35, rarity: 0.2, body: "#c8d6e2", fin: "#e07856", belly: "#ffffff",
    pattern: "ribbon", note: "A silver ribbon the trench lends to the night." },
  { id: "gilt", name: "Gilt Moonfish", depth: [0.30, 0.85], kg: [1.5, 4.5], value: 95,
    strength: 1.25, rarity: 0.07, body: "#f4c542", fin: "#d98e1f", belly: "#fff6cf",
    pattern: "moon", note: "One sighting a season. The ledger leaves it a page." },
  { id: "boot", name: "Old Boot", depth: [0.55, 1.0], kg: [0.8, 1.4], value: 1,
    strength: 0.3, rarity: 0.16, body: "#6b4a33", fin: "#4c3323", belly: "#8a6a4d",
    pattern: "boot", note: "Left foot. The right one is still out there." },
];

export const UPGRADES = [
  { id: "rod", name: "Longer Rod", key: "1", costs: [35, 80, 150],
    blurb: "Cast farther across the trench." },
  { id: "line", name: "Silk Line", key: "2", costs: [30, 70, 140],
    blurb: "A wider safe band on the tension meter." },
  { id: "lure", name: "Brighter Lantern", key: "3", costs: [40, 90, 170],
    blurb: "Fish notice the lure from farther away." },
  { id: "basket", name: "Iced Basket", key: "4", costs: [45, 100, 190],
    blurb: "Every catch sells for 15% more per level." },
];

export const WEATHER = {
  calm: { label: "Calm", drift: 0, bite: 1.0 },
  breeze: { label: "Breeze", drift: 26, bite: 1.12 },
  rain: { label: "Star-rain", drift: -14, bite: 1.28 },
};

export const PALETTE = {
  ink: "#12242e", paper: "#fdf6e3", brass: "#d9a441",
  skyTop: "#16283f", skyMid: "#2c4a63", horizon: "#e8a56b",
  waterTop: "#2e7d8c", waterMid: "#1d5468", waterDeep: "#0d2f42",
  rock: "#33424e", kelp: "#2f7a5c",
};
