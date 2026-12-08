// Timeline for "What If the Library of Alexandria Never Burned?" — 36 shots locked to words.json (76.62 s, 2299 f).
import { WORDS } from "./words";
import type { V3 } from "./kit";
import type { PoseSpec, Viseme } from "./actor";
import { lerp, lerp3 } from "./kit";

export const FPS = 30;
export const TOTAL = 2299;

export type SetId = "city" | "hall" | "workshop" | "road" | "egypt" | "ocean" | "beach" | "space";
export type Mode =
  | "day" | "dusk" | "fire" | "sunrise" | "launch"
  | "hall" | "hall_fire" | "workshop" | "road" | "desert" | "ocean" | "beach" | "space";

export type CamKey = { p0: V3; p1: V3; l0: V3; l1?: V3; fov0?: number; fov1?: number };
export type Shot = {
  id: string; a: number; b: number; set: SetId; mode: Mode; cam?: CamKey;
  past?: boolean; shake?: [number, number, number][]; // [frame, duration, amplitude]
};

export const SHOTS: Shot[] = [
  { id: "lib_hook", a: 0, b: 48, set: "city", mode: "day", cam: { p0: [4, 1.2, -6], p1: [0, 4.5, -10], l0: [-22, 7, -22], l1: [-24, 6.2, -22], fov0: 52, fov1: 48 } },
  { id: "hall_hook", a: 48, b: 102, set: "hall", mode: "hall", cam: { p0: [0, 1.8, 5], p1: [0, 2.8, -5], l0: [0, 3.2, -30], l1: [0, 3.6, -32], fov0: 54, fov1: 50 } },
  { id: "harbor_48bc", a: 102, b: 162, set: "city", mode: "dusk", cam: { p0: [26, 8, 16], p1: [19, 5, 11], l0: [6, 1.5, -4], l1: [6, 1.2, -3], fov0: 46, fov1: 42 } },
  { id: "caesar_trapped", a: 162, b: 234, set: "city", mode: "dusk", cam: { p0: [11.2, 1.5, 3.8], p1: [10.0, 1.65, 2.9], l0: [5.6, 1.3, 0], l1: [6.2, 1.45, 0], fov0: 44, fov1: 40 } },
  { id: "caesar_torch", a: 234, b: 282, set: "city", mode: "dusk", cam: { p0: [8.9, 1.85, 2.5], p1: [8.45, 1.95, 1.9], l0: [7, 1.9, 0], fov0: 40, fov1: 36 } },
  { id: "set_fire", a: 282, b: 354, set: "city", mode: "dusk", cam: { p0: [2.5, 2.4, 6.5], p1: [3.8, 3.4, 8], l0: [10, 1.2, -4], l1: [11.5, 1.2, -5.5], fov0: 50, fov1: 48 }, shake: [[322, 9, 0.12]] },
  { id: "fire_spreads", a: 354, b: 399, set: "city", mode: "fire", past: true, cam: { p0: [7, 9, 7], p1: [3, 11, 3], l0: [-18, 2, -16], l1: [-22, 3, -20], fov0: 48, fov1: 46 } },
  { id: "hall_flames", a: 399, b: 450, set: "hall", mode: "hall_fire", past: true, cam: { p0: [-3.4, 1.9, -1], p1: [-1.8, 2.5, -4.5], l0: [6, 3, -15], l1: [6.5, 3.4, -17], fov0: 50, fov1: 46 } },
  { id: "librarian_shock", a: 450, b: 498, set: "hall", mode: "hall_fire", past: true, cam: { p0: [0.9, 1.55, -5.0], p1: [0.5, 1.7, -6.0], l0: [-1, 1.6, -9], fov0: 44, fov1: 40 } },
  { id: "scroll_ash", a: 498, b: 546, set: "hall", mode: "hall_fire", past: true, cam: { p0: [1.25, 1.55, -4.85], p1: [0.85, 1.32, -5.25], l0: [0.25, 1.06, -6.1], fov0: 40, fov1: 36 } },
  { id: "rewind_caesar", a: 546, b: 606, set: "city", mode: "dusk", cam: { p0: [10.2, 1.3, 3.0], p1: [8.2, 1.25, 4.4], l0: [7, 1.9, 0], l1: [7.4, 2.0, -0.2], fov0: 44, fov1: 42 } },
  { id: "wind_shifts", a: 606, b: 666, set: "city", mode: "dusk", cam: { p0: [6.6, 1.25, 3.0], p1: [7.1, 1.0, 2.5], l0: [9, 4.2, -1.2], l1: [9, 4.6, -1.2], fov0: 50, fov1: 46 }, shake: [[620, 7, 0.05]] },
  { id: "library_survives", a: 666, b: 732, set: "city", mode: "sunrise", cam: { p0: [-3, 1.0, -6], p1: [-5.5, 3.2, -11], l0: [-22, 7.5, -22], l1: [-24, 6.5, -22], fov0: 50, fov1: 46 } },
  { id: "half_million", a: 732, b: 795, set: "hall", mode: "hall", cam: { p0: [5.2, 2.0, 1], p1: [5.2, 2.8, -12], l0: [8.6, 2.6, -7], l1: [8.6, 3.4, -20], fov0: 50, fov1: 48 } },
  { id: "every_idea", a: 795, b: 876, set: "hall", mode: "hall", cam: { p0: [3.8, 2.3, -10.2], p1: [-3.0, 2.6, -10.6], l0: [0, 1.5, -14], fov0: 46, fov1: 44 } },
  { id: "one_building", a: 876, b: 927, set: "city", mode: "sunrise", cam: { p0: [-6, 3, -12], p1: [14, 15, 8], l0: [-24, 5, -22], l1: [-22, 3, -20], fov0: 50, fov1: 50 } },
  { id: "glowing_scroll", a: 927, b: 993, set: "hall", mode: "hall", cam: { p0: [5.4, 1.85, -7.6], p1: [6.5, 1.75, -8.9], l0: [8.2, 1.75, -10], fov0: 44, fov1: 38 } },
  { id: "hero_intro", a: 993, b: 1062, set: "workshop", mode: "workshop", cam: { p0: [0.9, 1.65, 3.4], p1: [0.1, 1.75, 2.5], l0: [-0.4, 1.55, -1], fov0: 46, fov1: 42 } },
  { id: "aeolipile", a: 1062, b: 1149, set: "workshop", mode: "workshop", cam: { p0: [2.9, 2.0, 0.4], p1: [-0.6, 2.2, 0.8], l0: [0.9, 1.9, -1.3], fov0: 42, fov1: 40 } },
  { id: "steam_engine", a: 1149, b: 1191, set: "workshop", mode: "workshop", cam: { p0: [3.0, 1.55, 2.9], p1: [2.3, 1.7, 2.2], l0: [0.2, 1.6, -1.1], fov0: 46, fov1: 42 } },
  { id: "our_world_party", a: 1191, b: 1236, set: "workshop", mode: "workshop", past: true, cam: { p0: [-2.0, 1.7, 3.0], p1: [-1.3, 1.8, 2.3], l0: [1.2, 1.5, -0.6], fov0: 48, fov1: 44 } },
  { id: "party_trick", a: 1236, b: 1284, set: "workshop", mode: "workshop", past: true, cam: { p0: [0.4, 1.75, 2.4], p1: [0.9, 1.8, 1.8], l0: [2.6, 1.6, -0.4], fov0: 44, fov1: 40 } },
  { id: "bored_student", a: 1284, b: 1332, set: "hall", mode: "hall", cam: { p0: [3.7, 1.7, -0.4], p1: [3.2, 1.75, -0.9], l0: [2.2, 1.55, -3], fov0: 44, fov1: 40 } },
  { id: "student_reads", a: 1332, b: 1374, set: "hall", mode: "hall", cam: { p0: [3.0, 1.8, -1.0], p1: [2.6, 1.85, -1.7], l0: [2.2, 1.7, -3], fov0: 40, fov1: 36 } },
  { id: "what_if_cart", a: 1374, b: 1431, set: "hall", mode: "hall", cam: { p0: [1.2, 1.05, -1.3], p1: [1.6, 0.95, -1.8], l0: [2.2, 1.95, -3], fov0: 46, fov1: 44 }, shake: [[1376, 6, 0.04]] },
  { id: "road_100ad", a: 1431, b: 1476, set: "road", mode: "road", cam: { p0: [7, 2.2, 14], p1: [5.5, 3.6, 11], l0: [0, 1.2, -24], l1: [0, 1.2, -22], fov0: 46, fov1: 44 } },
  { id: "cart_rattle", a: 1476, b: 1557, set: "road", mode: "road" },
  { id: "egypt_300", a: 1557, b: 1602, set: "egypt", mode: "desert", cam: { p0: [16, 1.4, 20], p1: [15, 6.5, 17], l0: [2, 5, -40], l1: [0, 7, -50], fov0: 50, fov1: 48 } },
  { id: "factories", a: 1602, b: 1683, set: "egypt", mode: "desert", cam: { p0: [-3.6, 1.5, 6.5], p1: [-1.6, 2.4, 4.6], l0: [3, 4.5, -14], l1: [3, 6, -16], fov0: 50, fov1: 48 } },
  { id: "steamship_wide", a: 1683, b: 1734, set: "ocean", mode: "ocean" },
  { id: "steamship_bow", a: 1734, b: 1782, set: "ocean", mode: "ocean" },
  { id: "columbus", a: 1782, b: 1818, set: "ocean", mode: "ocean", cam: { p0: [43.6, 2.7, 20.8], p1: [43.0, 2.8, 19.8], l0: [40, 2.9, 16], fov0: 42, fov1: 38 } },
  { id: "columbus_never", a: 1818, b: 1872, set: "ocean", mode: "ocean", cam: { p0: [44.5, 2.9, 22.5], p1: [45.5, 3.1, 23.5], l0: [38, 3.2, 8], l1: [39, 3.4, 8], fov0: 50, fov1: 50 } },
  { id: "romans_land", a: 1872, b: 1920, set: "beach", mode: "beach", cam: { p0: [5.2, 1.3, 4.2], p1: [4.0, 1.7, 3.0], l0: [-1.2, 1.1, -4], fov0: 48, fov1: 44 }, shake: [[1884, 6, 0.05]] },
  { id: "plant_banner", a: 1920, b: 1986, set: "beach", mode: "beach", cam: { p0: [1.5, 1.0, -4.0], p1: [0.7, 1.25, -3.1], l0: [0, 1.9, 0.4], fov0: 46, fov1: 42 }, shake: [[1938, 7, 0.06]] },
  { id: "launch_1000", a: 1986, b: 2055, set: "city", mode: "launch", cam: { p0: [9, 1.4, 22], p1: [5, 3.0, 19], l0: [-12, 5.5, 10], l1: [-12, 6.5, 10], fov0: 50, fov1: 46 } },
  { id: "liftoff", a: 2055, b: 2118, set: "city", mode: "launch", shake: [[2060, 50, 0.09]] },
  { id: "to_moon", a: 2118, b: 2181, set: "space", mode: "space" },
  { id: "one_day", a: 2181, b: 2241, set: "city", mode: "dusk", cam: { p0: [9.8, 1.55, 3.6], p1: [9.0, 1.65, 2.9], l0: [7, 1.75, 0], fov0: 42, fov1: 38 } },
  { id: "other_way", a: 2241, b: TOTAL, set: "city", mode: "dusk", cam: { p0: [10.6, 2.4, 3.8], p1: [14, 9.5, 10], l0: [9, 4.6, -1.2], l1: [-8, 8, -18], fov0: 46, fov1: 50 } },
];

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------- Captions: 1–2 words at a time ----------
export type Cue = { a: number; b: number; text: string };
export const CAPTIONS: Cue[] = (() => {
  const out: Cue[] = [];
  let i = 0;
  while (i < WORDS.length) {
    const [w0, f0, f1] = WORDS[i];
    let text = w0;
    let end = f1;
    let j = i + 1;
    const punct = /[.,?!]$/.test(w0);
    if (!punct && j < WORDS.length) {
      const [w1, g0, g1] = WORDS[j];
      if ((text + " " + w1).length <= 13 && g0 - f1 < 8 && w0.length <= 7) {
        text += " " + w1; end = g1; j++;
      }
    }
    out.push({ a: f0, b: end, text });
    i = j;
  }
  // hold each cue until the next one starts (max +14 f of air)
  for (let k = 0; k < out.length; k++) {
    const next = out[k + 1]?.a ?? TOTAL;
    out[k].b = Math.min(next, Math.max(out[k].b + 4, Math.min(out[k].b + 14, next)));
  }
  return out;
})();
export const cueAt = (f: number) => CAPTIONS.find((c) => f >= c.a && f < c.b);

// ---------- Lip-sync from words.json (syllable visemes) ----------
const vowelGroups = (w: string) => (w.toLowerCase().match(/[aeiouy]+/g) ?? ["a"]);
export const visemeAt = (f: number, rest: Viseme = "closed"): Viseme => {
  for (const [w, f0, f1] of WORDS) {
    if (f >= f0 && f < Math.max(f1, f0 + 3)) {
      const groups = vowelGroups(w.replace(/[^a-zA-Z0-9]/g, "") || "a");
      const n = groups.length;
      const len = Math.max(3, f1 - f0);
      const si = Math.min(n - 1, Math.floor(((f - f0) / len) * n));
      const local = ((f - f0) / len) * n - si;
      if (local > 0.72 && si < n - 1) return "narrow_open";
      const g = groups[si];
      if (/[?!]$/.test(w) && si === n - 1) return "shout_o";
      if (g.includes("o") || g.includes("u")) return local < 0.5 ? "shout_o" : "narrow_open";
      if (g.includes("a")) return "open_d";
      if (g.includes("e") || g.includes("i")) return "teeth_grid";
      return "narrow_open";
    }
  }
  return rest;
};

// ---------- Pose library ----------
export const P: Record<string, PoseSpec> = {
  idle: { lElbow: [-0.36, 0.9, 0.04], lHand: [-0.34, 0.58, 0.1], rElbow: [0.36, 0.9, 0.04], rHand: [0.34, 0.58, 0.1] },
  hips: { lElbow: [-0.56, 0.98, -0.04], lHand: [-0.3, 0.78, 0.1], rElbow: [0.56, 0.98, -0.04], rHand: [0.3, 0.78, 0.1] },
  point: { lElbow: [-0.36, 0.9, 0.04], lHand: [-0.34, 0.58, 0.1], rElbow: [0.42, 1.28, 0.28], rHand: [0.58, 1.42, 0.66] },
  pointUp: { lElbow: [-0.36, 0.9, 0.08], lHand: [-0.3, 0.62, 0.16], rElbow: [0.44, 1.55, 0.12], rHand: [0.46, 1.96, 0.2] },
  armsUp: { lElbow: [-0.52, 1.55, 0.06], lHand: [-0.58, 1.96, 0.12], rElbow: [0.52, 1.55, 0.06], rHand: [0.58, 1.96, 0.12] },
  torchUp: { lElbow: [-0.38, 0.92, 0.1], lHand: [-0.3, 0.64, 0.18], rElbow: [0.46, 1.42, 0.16], rHand: [0.44, 1.78, 0.26] },
  throwBack: { lElbow: [-0.4, 1.1, 0.25], lHand: [-0.35, 1.25, 0.55], rElbow: [0.48, 1.45, -0.2], rHand: [0.5, 1.75, -0.5] },
  throwFwd: { lElbow: [-0.4, 0.95, -0.1], lHand: [-0.4, 0.7, -0.2], rElbow: [0.38, 1.4, 0.42], rHand: [0.34, 1.5, 0.85] },
  shrug: { lElbow: [-0.46, 0.96, 0.14], lHand: [-0.64, 1.2, 0.28], rElbow: [0.46, 0.96, 0.14], rHand: [0.64, 1.2, 0.28] },
  chinRest: { lElbow: [-0.38, 1.02, 0.28], lHand: [-0.22, 1.08, 0.52], rElbow: [0.2, 1.02, 0.5], rHand: [0.08, 1.46, 0.4] },
  read: { lElbow: [-0.38, 1.0, 0.26], lHand: [-0.2, 1.16, 0.52], rElbow: [0.38, 1.0, 0.26], rHand: [0.2, 1.16, 0.52] },
  clap: { lElbow: [-0.36, 1.05, 0.26], lHand: [-0.04, 1.28, 0.48], rElbow: [0.36, 1.05, 0.26], rHand: [0.04, 1.28, 0.48] },
  clapOpen: { lElbow: [-0.38, 1.05, 0.26], lHand: [-0.2, 1.3, 0.46], rElbow: [0.38, 1.05, 0.26], rHand: [0.2, 1.3, 0.46] },
  present: { lElbow: [-0.36, 0.9, 0.04], lHand: [-0.34, 0.58, 0.1], rElbow: [0.52, 1.1, 0.2], rHand: [0.82, 1.22, 0.42] },
  presentBoth: { lElbow: [-0.52, 1.1, 0.2], lHand: [-0.8, 1.24, 0.42], rElbow: [0.52, 1.1, 0.2], rHand: [0.82, 1.24, 0.42] },
  spyglass: { lElbow: [-0.3, 1.38, 0.32], lHand: [-0.08, 1.7, 0.48], rElbow: [0.34, 1.3, 0.3], rHand: [0.06, 1.66, 0.4] },
  droop: { lElbow: [-0.3, 0.86, 0.14], lHand: [-0.24, 0.5, 0.24], rElbow: [0.3, 0.86, 0.14], rHand: [0.24, 0.5, 0.24] },
  plant: { lElbow: [-0.36, 1.25, 0.32], lHand: [-0.06, 1.5, 0.48], rElbow: [0.34, 1.0, 0.32], rHand: [0.06, 1.1, 0.48] },
  lever: { lElbow: [-0.34, 1.0, 0.3], lHand: [-0.14, 1.05, 0.56], rElbow: [0.34, 1.0, 0.3], rHand: [0.14, 1.05, 0.56] },
  spear: { lElbow: [-0.38, 0.92, 0.08], lHand: [-0.32, 0.64, 0.16], rElbow: [0.44, 1.0, 0.18], rHand: [0.38, 1.12, 0.36] },
  facepalm: { lElbow: [-0.36, 0.9, 0.04], lHand: [-0.34, 0.58, 0.1], rElbow: [0.26, 1.2, 0.46], rHand: [0.06, 1.72, 0.42] },
  wave: { lElbow: [-0.36, 0.9, 0.04], lHand: [-0.34, 0.58, 0.1], rElbow: [0.55, 1.4, 0.1], rHand: [0.62, 1.85, 0.12] },
};
export const mixPose = (a: PoseSpec, b: PoseSpec, t: number, extra: Partial<PoseSpec> = {}): PoseSpec => ({
  lElbow: lerp3(a.lElbow, b.lElbow, t), lHand: lerp3(a.lHand, b.lHand, t),
  rElbow: lerp3(a.rElbow, b.rElbow, t), rHand: lerp3(a.rHand, b.rHand, t),
  leanX: lerp(a.leanX ?? 0, b.leanX ?? 0, t), leanZ: lerp(a.leanZ ?? 0, b.leanZ ?? 0, t),
  headYaw: lerp(a.headYaw ?? 0, b.headYaw ?? 0, t), headPitch: lerp(a.headPitch ?? 0, b.headPitch ?? 0, t),
  kneeBend: lerp(a.kneeBend ?? 0.08, b.kneeBend ?? 0.08, t),
  ...extra,
});
// subtle breathing / gesture jitter so nobody is ever frozen
export const alive = (p: PoseSpec, f: number, seed = 0, amt = 1): PoseSpec => {
  const s = Math.sin(f * 0.11 + seed) * 0.012 * amt;
  const add = (v: V3, k: number): V3 => [v[0], v[1] + s * k, v[2] + Math.sin(f * 0.07 + seed + k) * 0.01 * amt];
  return {
    ...p,
    lElbow: add(p.lElbow, 1), lHand: add(p.lHand, 1.6), rElbow: add(p.rElbow, 1), rHand: add(p.rHand, 1.6),
    headYaw: (p.headYaw ?? 0) + Math.sin(f * 0.05 + seed) * 0.04 * amt,
    headPitch: (p.headPitch ?? 0) + Math.sin(f * 0.083 + seed * 2) * 0.025 * amt,
    leanZ: (p.leanZ ?? 0) + Math.sin(f * 0.06 + seed) * 0.015 * amt,
  };
};
export const blinkAt = (f: number, seed = 0) => (((f + seed * 17) % 83) < 3 ? 1 : 0);
