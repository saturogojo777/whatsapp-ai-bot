// HUSH HAUL — M01 "The Maple Bungalow": level data (world units are pixels, 1px ≈ 1.25cm)

export const WORLD_W = 1440;
export const WORLD_H = 1120;

export interface Rect { x: number; y: number; w: number; h: number }
export interface Pt { x: number; y: number }
export const R = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

export const YARD: Rect = R(52, 52, 1336, 923); // walkable outdoor bounds
export const EXIT_ZONE: Rect = R(572, 936, 96, 42);
export const START: Pt = { x: 515, y: 930 };
export const GATE_X0 = 590;
export const GATE_X1 = 650;
export const FENCE_Y = 960;
export const HOUSE: Rect = R(240, 160, 960, 640);

export interface RoomDef { id: string; name: string; rect: Rect }
export const ROOMS: RoomDef[] = [
  { id: 'bedroom', name: 'the master bedroom', rect: R(240, 160, 400, 280) },
  { id: 'bath', name: 'the bathroom', rect: R(640, 160, 160, 280) },
  { id: 'study', name: 'the study', rect: R(800, 160, 400, 280) },
  { id: 'hall', name: 'the hallway', rect: R(240, 440, 960, 80) },
  { id: 'kitchen', name: 'the kitchen', rect: R(240, 520, 360, 280) },
  { id: 'living', name: 'the living room', rect: R(600, 520, 600, 280) },
];

export function inRect(x: number, y: number, r: Rect, pad = 0): boolean {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}
export function roomAt(x: number, y: number): RoomDef | null {
  for (const r of ROOMS) if (inRect(x, y, r.rect)) return r;
  return null;
}
export function roomName(x: number, y: number): string {
  return roomAt(x, y)?.name ?? 'the garden';
}

// ---------- walls ----------
function hWall(y: number, x0: number, x1: number, gaps: [number, number][], t: number): Rect[] {
  const out: Rect[] = [];
  let cur = x0;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a > cur) out.push(R(cur, y - t / 2, a - cur, t));
    cur = b;
  }
  if (x1 > cur) out.push(R(cur, y - t / 2, x1 - cur, t));
  return out;
}
function vWall(x: number, y0: number, y1: number, gaps: [number, number][], t: number): Rect[] {
  const out: Rect[] = [];
  let cur = y0;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a > cur) out.push(R(x - t / 2, cur, t, a - cur));
    cur = b;
  }
  if (y1 > cur) out.push(R(x - t / 2, cur, t, y1 - cur));
  return out;
}
export const EXT_T = 14;
export const INT_T = 10;
export const EXT_WALLS: Rect[] = [
  ...hWall(160, 233, 1207, [], EXT_T),
  ...hWall(800, 233, 1207, [[384, 456], [964, 1036]], EXT_T),
  ...vWall(240, 167, 793, [], EXT_T),
  ...vWall(1200, 167, 793, [], EXT_T),
];
export const INT_WALLS: Rect[] = [
  ...hWall(440, 247, 1193, [[484, 556], [684, 756], [964, 1036]], INT_T),
  ...hWall(520, 247, 1193, [[384, 456], [760, 900]], INT_T),
  ...vWall(640, 167, 440, [], INT_T),
  ...vWall(800, 167, 440, [], INT_T),
  ...vWall(600, 520, 793, [[640, 720]], INT_T),
];
export const WALLS: Rect[] = [...EXT_WALLS, ...INT_WALLS];

export interface WindowDef { x: number; y: number; len: number; o: 'h' | 'v'; frost?: boolean }
export const WINDOWS: WindowDef[] = [
  { x: 380, y: 160, len: 90, o: 'h' },
  { x: 240, y: 262, len: 80, o: 'v' },
  { x: 720, y: 160, len: 50, o: 'h', frost: true },
  { x: 1000, y: 160, len: 110, o: 'h' },
  { x: 1200, y: 480, len: 40, o: 'v' },
  { x: 240, y: 655, len: 80, o: 'v' },
  { x: 540, y: 800, len: 52, o: 'h' },
  { x: 800, y: 800, len: 100, o: 'h' },
  { x: 1130, y: 800, len: 70, o: 'h' },
];

// ---------- doors (all sit in horizontal walls) ----------
export interface DoorDef {
  id: string; name: string; x: number; y: number; w: number;
  hinge: 'start' | 'end'; swing: 1 | -1; locked: boolean; noise: number;
}
export const DOORS: DoorDef[] = [
  { id: 'bedroom', name: 'Bedroom door', x: 520, y: 440, w: 72, hinge: 'start', swing: -1, locked: false, noise: 70 },
  { id: 'bath', name: 'Bathroom door', x: 720, y: 440, w: 72, hinge: 'start', swing: -1, locked: false, noise: 70 },
  { id: 'study', name: 'Study door', x: 1000, y: 440, w: 72, hinge: 'end', swing: -1, locked: true, noise: 85 },
  { id: 'kitchen', name: 'Kitchen door', x: 420, y: 520, w: 72, hinge: 'start', swing: 1, locked: false, noise: 70 },
  { id: 'back', name: 'Back door', x: 420, y: 800, w: 72, hinge: 'start', swing: -1, locked: false, noise: 110 },
  { id: 'front', name: 'Front door', x: 1000, y: 800, w: 72, hinge: 'start', swing: -1, locked: false, noise: 170 },
];
export function doorGeom(d: DoorDef) {
  const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2;
  const hx = d.hinge === 'start' ? x0 : x1;
  const closed = d.hinge === 'start' ? 0 : Math.PI;
  const open = d.hinge === 'start' ? (d.swing * Math.PI) / 2 : Math.PI - (d.swing * Math.PI) / 2;
  return { hx, hy: d.y, closed, open, rect: R(x0, d.y - 4, d.w, 8), len: d.w - 4 };
}

// ---------- furniture ----------
export interface Furn { id: string; kind: string; x: number; y: number; w: number; h: number; solid?: boolean }
export const FURN: Furn[] = [
  // bedroom
  { id: 'bed', kind: 'bed', x: 290, y: 170, w: 120, h: 160 },
  { id: 'nsL', kind: 'nightstand', x: 250, y: 170, w: 36, h: 36 },
  { id: 'nsR', kind: 'nightstand', x: 414, y: 170, w: 36, h: 36 },
  { id: 'dresser', kind: 'dresser', x: 470, y: 170, w: 96, h: 40 },
  { id: 'wardrobe', kind: 'wardrobe', x: 574, y: 200, w: 60, h: 120 },
  { id: 'bench', kind: 'bench', x: 290, y: 340, w: 120, h: 26 },
  // bathroom
  { id: 'tub', kind: 'tub', x: 650, y: 170, w: 140, h: 60 },
  { id: 'toilet', kind: 'toilet', x: 752, y: 250, w: 38, h: 52 },
  { id: 'vanity', kind: 'vanity', x: 650, y: 250, w: 34, h: 84 },
  // study
  { id: 'desk', kind: 'desk', x: 940, y: 172, w: 160, h: 60 },
  { id: 'shelfW', kind: 'shelfW', x: 808, y: 190, w: 34, h: 190 },
  { id: 'shelfE', kind: 'shelfE', x: 1160, y: 190, w: 34, h: 200 },
  { id: 'filing', kind: 'filing', x: 850, y: 172, w: 60, h: 36 },
  { id: 'leather', kind: 'armchair', x: 1090, y: 300, w: 56, h: 56 },
  // hallway
  { id: 'closet', kind: 'closet', x: 247, y: 452, w: 46, h: 56 },
  { id: 'console', kind: 'console', x: 580, y: 445, w: 72, h: 12 },
  // kitchen
  { id: 'fridge', kind: 'fridge', x: 247, y: 526, w: 50, h: 54 },
  { id: 'counter', kind: 'counter', x: 247, y: 580, w: 38, h: 200 },
  { id: 'ktable', kind: 'ktable', x: 430, y: 590, w: 100, h: 60 },
  { id: 'kchairW', kind: 'chair', x: 410, y: 606, w: 20, h: 28 },
  { id: 'kchairE', kind: 'chair', x: 530, y: 606, w: 20, h: 28 },
  // living room
  { id: 'dtable', kind: 'dtable', x: 665, y: 560, w: 80, h: 80 },
  { id: 'dchairW', kind: 'chair', x: 643, y: 586, w: 22, h: 28 },
  { id: 'dchairE', kind: 'chair', x: 745, y: 586, w: 22, h: 28 },
  { id: 'sofa', kind: 'sofa', x: 950, y: 585, w: 62, h: 140 },
  { id: 'coffee', kind: 'coffee', x: 1070, y: 625, w: 38, h: 80 },
  { id: 'tvunit', kind: 'tvunit', x: 1160, y: 600, w: 36, h: 130 },
  { id: 'arm1', kind: 'armchair', x: 1090, y: 540, w: 52, h: 52 },
  { id: 'arm2', kind: 'armchair', x: 1090, y: 736, w: 52, h: 50 },
  { id: 'sideboard', kind: 'sideboard', x: 920, y: 528, w: 110, h: 28 },
  { id: 'plantA', kind: 'plant', x: 612, y: 752, w: 34, h: 34 },
  { id: 'plantB', kind: 'plant', x: 1150, y: 530, w: 34, h: 34 },
];

// outdoor solids (hedges, trees, shed)
export const OUT_SOLIDS: Rect[] = [
  R(250, 812, 120, 24), R(480, 812, 140, 24), R(700, 812, 200, 24), R(1060, 812, 130, 24),
  R(70, 62, 100, 70), // shed
  R(98, 238, 44, 44), R(1298, 248, 44, 44), R(108, 688, 44, 44), R(1308, 708, 44, 44),
  R(150, 878, 44, 44), R(1270, 868, 44, 44),
  // fence line with gate gap
  R(YARD.x, FENCE_Y - 4, GATE_X0 - YARD.x, 8), R(GATE_X1, FENCE_Y - 4, YARD.x + YARD.w - GATE_X1, 8),
];

// ---------- interactive content ----------
export interface LootDef {
  id: string; name: string; value: number; heavy: boolean; target?: boolean;
  x: number; y: number; use: Pt; kind: string;
}
export const LOOT: LootDef[] = [
  { id: 'wallet', name: "Harlan's Wallet", value: 180, heavy: false, x: 268, y: 192, use: { x: 266, y: 228 }, kind: 'wallet' },
  { id: 'jewel', name: 'Jewellery Box', value: 450, heavy: false, x: 518, y: 190, use: { x: 518, y: 238 }, kind: 'jewel' },
  { id: 'cutlery', name: 'Silver Cutlery Case', value: 140, heavy: false, x: 480, y: 620, use: { x: 480, y: 674 }, kind: 'cutlery' },
  { id: 'candles', name: 'Brass Candlesticks', value: 320, heavy: true, x: 705, y: 600, use: { x: 705, y: 668 }, kind: 'candles' },
  { id: 'clock', name: 'Heirloom Brass Clock', value: 1500, heavy: true, target: true, x: 1062, y: 200, use: { x: 1062, y: 264 }, kind: 'clock' },
];

export interface HideDef { id: string; name: string; x: number; y: number; use: Pt }
export const HIDES: HideDef[] = [
  { id: 'closet', name: 'Coat closet', x: 270, y: 480, use: { x: 322, y: 480 } },
  { id: 'wardrobe', name: 'Wardrobe', x: 604, y: 260, use: { x: 545, y: 260 } },
];

export const TV = { x: 1178, y: 665, use: { x: 1135, y: 665 } as Pt };
export const RADIO = { x: 266, y: 764, use: { x: 318, y: 764 } as Pt };

export interface LightDef { x: number; y: number; r: number; c: [number, number, number]; i: number; tv?: boolean; lamp?: boolean }
export const LIGHTS: LightDef[] = [
  { x: 268, y: 188, r: 200, c: [255, 190, 115], i: 0.8, lamp: true },
  { x: 432, y: 188, r: 200, c: [255, 190, 115], i: 0.8, lamp: true },
  { x: 440, y: 482, r: 170, c: [255, 210, 150], i: 0.5 },
  { x: 770, y: 482, r: 170, c: [255, 210, 150], i: 0.5 },
  { x: 1080, y: 482, r: 150, c: [255, 210, 150], i: 0.35 },
  { x: 720, y: 330, r: 140, c: [170, 200, 255], i: 0.32 },
  { x: 964, y: 192, r: 270, c: [255, 186, 105], i: 0.95, lamp: true },
  { x: 1020, y: 340, r: 200, c: [255, 190, 120], i: 0.22 },
  { x: 420, y: 650, r: 300, c: [255, 224, 170], i: 0.72 },
  { x: 705, y: 600, r: 230, c: [255, 205, 140], i: 0.6 },
  { x: 628, y: 770, r: 190, c: [255, 190, 115], i: 0.55, lamp: true },
  { x: 940, y: 542, r: 190, c: [255, 190, 115], i: 0.5, lamp: true },
  { x: 1150, y: 665, r: 350, c: [120, 170, 255], i: 0.8, tv: true },
  // outside
  { x: 1000, y: 836, r: 210, c: [255, 205, 140], i: 0.95, lamp: true },
  { x: 420, y: 836, r: 180, c: [255, 205, 140], i: 0.75, lamp: true },
  { x: 760, y: 1002, r: 340, c: [255, 200, 130], i: 0.9, lamp: true },
  { x: 250, y: 1002, r: 300, c: [255, 200, 130], i: 0.8, lamp: true },
  { x: 1180, y: 1002, r: 300, c: [255, 200, 130], i: 0.8, lamp: true },
];

// ---------- resident (Mr. Harlan) daily route ----------
export interface Waypoint { x: number; y: number; face: number; wait: number; sweep: number; label: string }
export const ROUTE: Waypoint[] = [
  { x: 985, y: 655, face: 0, wait: 17, sweep: 0.12, label: 'Watching TV' },
  { x: 325, y: 715, face: Math.PI, wait: 6, sweep: 0.35, label: 'Making tea' },
  { x: 720, y: 372, face: -Math.PI / 2, wait: 7, sweep: 0.25, label: 'In the bathroom' },
  { x: 455, y: 372, face: Math.PI, wait: 5, sweep: 0.8, label: 'Checking the bedroom' },
];
export const RES_START: Pt = { x: 985, y: 655 };

export const VISION_RANGE = 300;
export const VISION_FOV = (104 * Math.PI) / 180;
export const CLOSE_SENSE = 44;

// ---------- geometry ----------
export function rayRect(ox: number, oy: number, dx: number, dy: number, r: Rect): number {
  let tmin = 0, tmax = Infinity;
  if (Math.abs(dx) < 1e-9) {
    if (ox < r.x || ox > r.x + r.w) return Infinity;
  } else {
    let t1 = (r.x - ox) / dx, t2 = (r.x + r.w - ox) / dx;
    if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }
  if (Math.abs(dy) < 1e-9) {
    if (oy < r.y || oy > r.y + r.h) return Infinity;
  } else {
    let t1 = (r.y - oy) / dy, t2 = (r.y + r.h - oy) / dy;
    if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }
  return tmin;
}
export function angDiff(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
export function dist(a: Pt, b: Pt): number { return Math.hypot(a.x - b.x, a.y - b.y); }
