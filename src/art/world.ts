import {
  DOORS, EXT_WALLS, FENCE_Y, FURN, GATE_X0, GATE_X1, HOUSE, INT_WALLS, LIGHTS, R, ROOMS, Rect, WALLS, WINDOWS,
  WORLD_H, WORLD_W, doorGeom, roomAt, Furn,
} from '../game/map';

export const S = 2; // world texture scale
export type Ctx = CanvasRenderingContext2D;

export function mk(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  return c;
}
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rnd = () => number;
const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function shOn(ctx: Ctx, blur: number, ox: number, oy: number, a = 0.5) {
  ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = blur * S; ctx.shadowOffsetX = ox * S; ctx.shadowOffsetY = oy * S;
}
function shOff(ctx: Ctx) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }
function lin(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: string[]) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), c));
  return g;
}
function side(f: Rect, s: 'n' | 's' | 'e' | 'w', t: number): Rect {
  switch (s) {
    case 'n': return R(f.x, f.y, f.w, t);
    case 's': return R(f.x, f.y + f.h - t, f.w, t);
    case 'w': return R(f.x, f.y, t, f.h);
    default: return R(f.x + f.w - t, f.y, t, f.h);
  }
}

// ------------------------------------------------------------ floors
function planks(ctx: Ctx, r: Rect, hue: number, sat: number, lit: number, ph: number, rand: Rnd) {
  ctx.save();
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  for (let y = r.y; y < r.y + r.h; y += ph) {
    let x = r.x - rand() * 90;
    while (x < r.x + r.w) {
      const len = 70 + rand() * 90;
      const l = lit + (rand() - 0.5) * 8, h = hue + (rand() - 0.5) * 6;
      ctx.fillStyle = lin(ctx, 0, y, 0, y + ph, [hsl(h, sat, l + 3), hsl(h, sat, l - 3)]);
      ctx.fillRect(x, y, len, ph);
      ctx.lineWidth = 0.5;
      for (let k = 0; k < 4; k++) {
        const gy = y + 1.5 + rand() * (ph - 3);
        ctx.strokeStyle = hsl(h, sat, l - 12, 0.12 + rand() * 0.2);
        ctx.beginPath(); ctx.moveTo(x, gy);
        ctx.bezierCurveTo(x + len * 0.3, gy + (rand() - 0.5) * 2, x + len * 0.65, gy + (rand() - 0.5) * 2, x + len, gy + (rand() - 0.5));
        ctx.stroke();
      }
      if (rand() < 0.12) { // knot
        const kx = x + 10 + rand() * (len - 20), ky = y + ph / 2;
        ctx.strokeStyle = hsl(h, sat, l - 14, 0.4); ctx.beginPath(); ctx.ellipse(kx, ky, 2.4, 1.3, 0, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, 0.9, ph);
      x += len;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fillRect(r.x, y + ph - 0.9, r.w, 0.9);
    ctx.fillStyle = 'rgba(255,240,210,0.06)'; ctx.fillRect(r.x, y, r.w, 0.7);
  }
  ctx.restore();
}
function tiles(ctx: Ctx, r: Rect, size: number, c1: string, c2: string, grout: string, rand: Rnd, checker: boolean) {
  ctx.save();
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  ctx.fillStyle = grout; ctx.fillRect(r.x, r.y, r.w, r.h);
  let row = 0;
  for (let y = r.y; y < r.y + r.h; y += size, row++) {
    let col = 0;
    for (let x = r.x; x < r.x + r.w; x += size, col++) {
      ctx.fillStyle = checker ? ((row + col) % 2 ? c1 : c2) : (rand() < 0.5 ? c1 : c2);
      ctx.fillRect(x + 0.7, y + 0.7, size - 1.4, size - 1.4);
      ctx.fillStyle = lin(ctx, x, y, x + size, y + size, ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.12)']);
      ctx.fillRect(x + 0.7, y + 0.7, size - 1.4, size - 1.4);
      if (rand() < 0.25) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '0,0,0' : '255,255,255'},${0.03 + rand() * 0.04})`; ctx.fillRect(x + 1, y + 1, size - 2, size - 2); }
    }
  }
  ctx.restore();
}
function rug(ctx: Ctx, r: Rect, base: string, band: string, accent: string, rand: Rnd) {
  ctx.save();
  shOn(ctx, 5, 1.5, 2.5, 0.45);
  rr(ctx, r.x, r.y, r.w, r.h, 5); ctx.fillStyle = base; ctx.fill(); shOff(ctx);
  rr(ctx, r.x, r.y, r.w, r.h, 5); ctx.clip();
  for (let i = 0; i < r.w * r.h / 18; i++) { // wool speckle
    ctx.fillStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},${rand() * 0.07})`;
    ctx.fillRect(r.x + rand() * r.w, r.y + rand() * r.h, 1.2, 1.2);
  }
  // diamond lattice field
  ctx.strokeStyle = accent; ctx.globalAlpha = 0.22; ctx.lineWidth = 0.8;
  const step = 14;
  ctx.beginPath();
  for (let k = -r.h; k < r.w; k += step) { ctx.moveTo(r.x + k, r.y); ctx.lineTo(r.x + k + r.h, r.y + r.h); ctx.moveTo(r.x + k + r.h, r.y); ctx.lineTo(r.x + k, r.y + r.h); }
  ctx.stroke(); ctx.globalAlpha = 1;
  // medallion
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  const mw = Math.min(r.w, r.h) * 0.3;
  ctx.fillStyle = band; ctx.globalAlpha = 0.5;
  ctx.beginPath(); ctx.moveTo(cx - mw * 1.6, cy); ctx.lineTo(cx, cy - mw); ctx.lineTo(cx + mw * 1.6, cy); ctx.lineTo(cx, cy + mw); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1; ctx.strokeStyle = accent; ctx.lineWidth = 1.2; ctx.stroke();
  // borders
  rr(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 3); ctx.strokeStyle = band; ctx.lineWidth = 5; ctx.stroke();
  rr(ctx, r.x + 11, r.y + 11, r.w - 22, r.h - 22, 2); ctx.strokeStyle = accent; ctx.lineWidth = 1.3; ctx.stroke();
  rr(ctx, r.x + 2.5, r.y + 2.5, r.w - 5, r.h - 5, 4); ctx.strokeStyle = accent; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.restore();
  // fringe
  ctx.strokeStyle = 'rgba(225,215,190,0.55)'; ctx.lineWidth = 0.8;
  const horizontal = r.w >= r.h;
  ctx.beginPath();
  if (horizontal) { for (let y = r.y + 2; y < r.y + r.h - 1; y += 2.4) { ctx.moveTo(r.x, y); ctx.lineTo(r.x - 4, y + (rand() - 0.5)); ctx.moveTo(r.x + r.w, y); ctx.lineTo(r.x + r.w + 4, y + (rand() - 0.5)); } }
  else { for (let x = r.x + 2; x < r.x + r.w - 1; x += 2.4) { ctx.moveTo(x, r.y); ctx.lineTo(x + (rand() - 0.5), r.y - 4); ctx.moveTo(x, r.y + r.h); ctx.lineTo(x + (rand() - 0.5), r.y + r.h + 4); } }
  ctx.stroke();
}

// ------------------------------------------------------------ furniture helpers
function base(ctx: Ctx, f: Rect, color: string, rad: number, blur = 9, ox = 4, oy = 7, a = 0.55) {
  shOn(ctx, blur, ox, oy, a);
  rr(ctx, f.x, f.y, f.w, f.h, rad); ctx.fillStyle = color; ctx.fill(); shOff(ctx);
}
function woodTop(ctx: Ctx, x: number, y: number, w: number, h: number, hue: number, sat: number, lit: number, rand: Rnd, rad = 3) {
  ctx.save();
  rr(ctx, x, y, w, h, rad); ctx.clip();
  ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [hsl(hue, sat, lit + 5), hsl(hue, sat, lit - 5)]);
  ctx.fillRect(x, y, w, h);
  const horiz = w >= h;
  const n = Math.floor((horiz ? h : w) / 2.1);
  ctx.lineWidth = 0.5;
  for (let i = 0; i < n; i++) {
    const p = (i + rand()) * 2.1;
    ctx.strokeStyle = hsl(hue, sat, lit - 14, 0.1 + rand() * 0.2);
    ctx.beginPath();
    if (horiz) { ctx.moveTo(x, y + p); ctx.bezierCurveTo(x + w * 0.3, y + p + (rand() - 0.5) * 2, x + w * 0.7, y + p + (rand() - 0.5) * 2, x + w, y + p); }
    else { ctx.moveTo(x + p, y); ctx.bezierCurveTo(x + p + (rand() - 0.5) * 2, y + h * 0.3, x + p + (rand() - 0.5) * 2, y + h * 0.7, x + p, y + h); }
    ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, rad); ctx.strokeStyle = 'rgba(255,230,190,0.22)'; ctx.lineWidth = 1; ctx.stroke();
  rr(ctx, x, y, w, h, rad); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.8; ctx.stroke();
}
function fabric(ctx: Ctx, r: Rect, c0: string, c1: string, rad: number, rand: Rnd) {
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, rad); ctx.clip();
  ctx.fillStyle = lin(ctx, r.x, r.y, r.x + r.w, r.y + r.h, [c0, c1]); ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 0.5; ctx.beginPath();
  for (let x = r.x; x < r.x + r.w; x += 1.6) { ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.05)'; ctx.beginPath();
  for (let y = r.y; y < r.y + r.h; y += 1.6) { ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); }
  ctx.stroke();
  for (let i = 0; i < 4; i++) { // soft wrinkles
    ctx.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},0.08)`; ctx.lineWidth = 1.2; ctx.beginPath();
    const yy = r.y + rand() * r.h; ctx.moveTo(r.x, yy); ctx.quadraticCurveTo(r.x + r.w / 2, yy + (rand() - 0.5) * 6, r.x + r.w, yy + (rand() - 0.5) * 4); ctx.stroke();
  }
  ctx.restore();
  rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, rad); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 0.9; ctx.stroke();
  rr(ctx, r.x, r.y, r.w, r.h, rad); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.7; ctx.stroke();
}
function brass(ctx: Ctx, x: number, y: number, r: number) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 0, x, y, r);
  g.addColorStop(0, '#f4dc9a'); g.addColorStop(0.55, '#c49a4a'); g.addColorStop(1, '#6e5222');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function lamp(ctx: Ctx, x: number, y: number, r: number) {
  shOn(ctx, 4, 1.5, 2.5, 0.5);
  ctx.fillStyle = '#c9a15a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); shOff(ctx);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, '#fff7e0'); g.addColorStop(0.6, '#f2d79a'); g.addColorStop(1, '#b98a46');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.6)'; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.stroke();
}
function chair(ctx: Ctx, f: Rect, back: 'n' | 's' | 'e' | 'w', rand: Rnd) {
  base(ctx, f, '#2a1c14', 4, 5, 2, 3, 0.5);
  woodTop(ctx, f.x, f.y, f.w, f.h, 24, 38, 28, rand, 4);
  const b = side(f, back, 5);
  rr(ctx, b.x, b.y, b.w, b.h, 2); ctx.fillStyle = 'rgba(30,18,10,0.65)'; ctx.fill();
  const seat = back === 'w' ? R(f.x + 6, f.y + 3, f.w - 8, f.h - 6) : back === 'e' ? R(f.x + 2, f.y + 3, f.w - 8, f.h - 6)
    : back === 'n' ? R(f.x + 3, f.y + 6, f.w - 6, f.h - 8) : R(f.x + 3, f.y + 2, f.w - 6, f.h - 8);
  fabric(ctx, seat, '#7a2f35', '#5c2227', 3, rand);
}
function armchair(ctx: Ctx, f: Rect, back: 'n' | 's' | 'e' | 'w', rand: Rnd, hue: number) {
  base(ctx, f, '#1a110c', 9, 9, 4, 6, 0.55);
  const body = (r: Rect, c0: string, c1: string, rad: number) => fabric(ctx, r, c0, c1, rad, rand);
  body(f, hsl(hue, 42, 24), hsl(hue, 42, 17), 9);
  const bk = side(f, back, 15);
  body(bk, hsl(hue, 40, 20), hsl(hue, 40, 13), 7);
  const horizontalBack = back === 'n' || back === 's';
  const a1 = horizontalBack ? R(f.x, f.y, 11, f.h) : R(f.x, f.y, f.w, 11);
  const a2 = horizontalBack ? R(f.x + f.w - 11, f.y, 11, f.h) : R(f.x, f.y + f.h - 11, f.w, 11);
  body(a1, hsl(hue, 40, 22), hsl(hue, 40, 15), 6);
  body(a2, hsl(hue, 40, 22), hsl(hue, 40, 15), 6);
  const seat = horizontalBack
    ? R(f.x + 11, back === 'n' ? f.y + 15 : f.y + 3, f.w - 22, f.h - 18)
    : R(back === 'w' ? f.x + 15 : f.x + 3, f.y + 11, f.w - 18, f.h - 22);
  body(seat, hsl(hue, 44, 30), hsl(hue, 44, 21), 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5;
  rr(ctx, seat.x + 3, seat.y + 3, seat.w - 6, 6, 3); ctx.stroke(); // leather sheen
  ctx.setLineDash([2, 2]); ctx.strokeStyle = 'rgba(220,190,140,0.35)'; ctx.lineWidth = 0.6;
  rr(ctx, seat.x + 2, seat.y + 2, seat.w - 4, seat.h - 4, 5); ctx.stroke(); ctx.setLineDash([]);
}
function plant(ctx: Ctx, f: Rect, rand: Rnd) {
  const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
  shOn(ctx, 8, 4, 6, 0.5); ctx.fillStyle = '#7a4430'; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 7); ctx.fill(); shOff(ctx);
  ctx.fillStyle = lin(ctx, cx - 12, cy - 12, cx + 12, cy + 12, ['#c07a56', '#7a4430']); ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c1d14'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 7); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + rand() * 0.3, len = 11 + rand() * 7;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = lin(ctx, 0, 0, len, 0, [hsl(125, 40, 16), hsl(118 + rand() * 20, 45, 30 + rand() * 12)]);
    ctx.beginPath(); ctx.ellipse(len * 0.6, 0, len * 0.55, 3.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(200,255,200,0.25)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(len * 1.05, 0); ctx.stroke();
    ctx.restore();
  }
}

// ------------------------------------------------------------ furniture painters
type Painter = (ctx: Ctx, f: Furn, rand: Rnd) => void;
const painters: Record<string, Painter> = {
  bed(ctx, f, rand) {
    base(ctx, R(f.x - 2, f.y - 2, f.w + 4, f.h + 4), '#150e0a', 5, 12, 5, 8, 0.6);
    woodTop(ctx, f.x - 2, f.y - 2, f.w + 4, f.h + 4, 20, 40, 17, rand, 5);
    woodTop(ctx, f.x - 2, f.y - 2, f.w + 4, 12, 20, 42, 22, rand, 4); // headboard
    const m = R(f.x + 3, f.y + 9, f.w - 6, f.h - 13);
    fabric(ctx, m, '#dcd8cb', '#b9b4a6', 5, rand);
    for (let i = 0; i < 2; i++) { // pillows
      const p = R(f.x + 7 + i * ((f.w - 18) / 2 + 4), f.y + 12, (f.w - 18) / 2, 32);
      shOn(ctx, 3, 1, 2, 0.35); rr(ctx, p.x, p.y, p.w, p.h, 9); ctx.fillStyle = '#eeeadf'; ctx.fill(); shOff(ctx);
      fabric(ctx, p, '#f4f1e6', '#d6d1c2', 9, rand);
      ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x + 5, p.y + p.h / 2); ctx.quadraticCurveTo(p.x + p.w / 2, p.y + p.h / 2 + 3, p.x + p.w - 5, p.y + p.h / 2); ctx.stroke();
    }
    const d = R(f.x + 3, f.y + 58, f.w - 6, f.h - 62);
    shOn(ctx, 4, 0, -2, 0.4); rr(ctx, d.x, d.y, d.w, d.h, 5); ctx.fillStyle = '#26303f'; ctx.fill(); shOff(ctx);
    fabric(ctx, d, '#3a4659', '#232c3a', 5, rand);
    const fold = R(d.x, d.y, d.w, 17); fabric(ctx, fold, '#566680', '#3d4a60', 4, rand); // folded-back top
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(d.x + 2, d.y + 17, d.w - 4, 2.5);
    ctx.fillStyle = lin(ctx, d.x, 0, d.x + d.w, 0, ['#8c6c36', '#d8b36a', '#8c6c36']); ctx.fillRect(d.x + 1, d.y + d.h - 34, d.w - 2, 6); // brass-toned runner
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); const yy = d.y + 24 + rand() * (d.h - 36); ctx.moveTo(d.x + 4, yy); ctx.quadraticCurveTo(d.x + d.w / 2, yy + (rand() - 0.5) * 8, d.x + d.w - 4, yy + (rand() - 0.5) * 5); ctx.stroke(); }
  },
  nightstand(ctx, f, rand) {
    base(ctx, f, '#1c120c', 3, 7, 3, 5, 0.55);
    woodTop(ctx, f.x, f.y, f.w, f.h, 24, 40, 26, rand, 3);
    lamp(ctx, f.x + f.w / 2, f.y + f.h / 2, 11);
  },
  dresser(ctx, f, rand) {
    base(ctx, f, '#1c120c', 3, 9, 4, 7, 0.55);
    woodTop(ctx, f.x, f.y, f.w, f.h, 22, 42, 25, rand, 3);
    ctx.fillStyle = 'rgba(235,225,205,0.8)'; rr(ctx, f.x + 8, f.y + 12, f.w - 16, 16, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,70,0.6)'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.fillStyle = 'rgba(180,200,215,0.7)'; ctx.beginPath(); ctx.arc(f.x + 14, f.y + 8, 3.5, 0, 7); ctx.fill();
    brass(ctx, f.x + f.w - 12, f.y + 8, 3);
  },
  wardrobe(ctx, f, rand) {
    base(ctx, f, '#150d08', 3, 11, 5, 8, 0.6);
    woodTop(ctx, f.x, f.y, f.w, f.h, 22, 40, 20, rand, 3);
    rr(ctx, f.x + 12, f.y + 5, f.w - 17, f.h - 10, 2); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.2; ctx.stroke();
    rr(ctx, f.x + 14, f.y + 7, f.w - 21, f.h - 14, 2); ctx.strokeStyle = 'rgba(255,220,170,0.14)'; ctx.lineWidth = 0.8; ctx.stroke();
    const fr = side(f, 'w', 10); // facing strip with doors
    ctx.fillStyle = lin(ctx, fr.x, 0, fr.x + fr.w, 0, ['#46301f', '#6a4a2e']); ctx.fillRect(fr.x, fr.y, fr.w, fr.h);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(fr.x, f.y + f.h / 2 - 0.5, 10, 1.2);
    for (const dy of [-6, 6]) brass(ctx, fr.x + 3, f.y + f.h / 2 + dy, 1.8);
  },
  closet(ctx, f, rand) {
    base(ctx, f, '#150d08', 3, 10, 5, 7, 0.6);
    woodTop(ctx, f.x, f.y, f.w, f.h, 24, 34, 24, rand, 3);
    rr(ctx, f.x + 4, f.y + 5, f.w - 14, f.h - 10, 2); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.2; ctx.stroke();
    const fr = side(f, 'e', 9);
    ctx.fillStyle = lin(ctx, fr.x, 0, fr.x + fr.w, 0, ['#5e4228', '#3c281a']); ctx.fillRect(fr.x, fr.y, fr.w, fr.h);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(fr.x, f.y + f.h / 2 - 0.5, 9, 1.2);
    for (const dy of [-5, 5]) brass(ctx, fr.x + 5, f.y + f.h / 2 + dy, 1.7);
  },
  bench(ctx, f, rand) {
    base(ctx, f, '#15100c', 6, 8, 3, 5, 0.5);
    fabric(ctx, f, '#4b4f5a', '#30333c', 6, rand);
    for (let i = 1; i < 6; i++) brass(ctx, f.x + (f.w / 6) * i, f.y + f.h / 2, 1.6);
  },
  tub(ctx, f) {
    base(ctx, f, '#a8adb2', 16, 8, 3, 5, 0.5);
    ctx.fillStyle = lin(ctx, f.x, f.y, f.x, f.y + f.h, ['#f1f2f3', '#c4c8cc']); rr(ctx, f.x, f.y, f.w, f.h, 16); ctx.fill();
    const b = R(f.x + 8, f.y + 8, f.w - 16, f.h - 16);
    ctx.fillStyle = lin(ctx, b.x, b.y, b.x, b.y + b.h, ['#aab2b9', '#e6e9ec']); rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#7f868c'; ctx.beginPath(); ctx.arc(b.x + b.w - 12, b.y + b.h / 2, 3, 0, 7); ctx.fill();
    for (const dy of [-5, 5]) brass(ctx, f.x + 4, f.y + f.h / 2 + dy, 2.2);
    ctx.fillStyle = '#d7dadd'; ctx.fillRect(f.x + 3, f.y + f.h / 2 - 1, 6, 2);
  },
  toilet(ctx, f) {
    base(ctx, f, '#9aa0a5', 6, 6, 3, 4, 0.45);
    ctx.fillStyle = lin(ctx, f.x + 24, 0, f.x + f.w, 0, ['#f1f2f3', '#cfd3d6']); rr(ctx, f.x + 24, f.y + 6, f.w - 24, f.h - 12, 4); ctx.fill();
    ctx.fillStyle = lin(ctx, f.x, f.y, f.x, f.y + f.h, ['#f6f7f8', '#cfd3d6']); ctx.beginPath(); ctx.ellipse(f.x + 15, f.y + f.h / 2, 15, 19, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#9fb0b9'; ctx.beginPath(); ctx.ellipse(f.x + 15, f.y + f.h / 2, 9, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c8ccd0'; ctx.beginPath(); ctx.arc(f.x + f.w - 4, f.y + f.h / 2, 2.2, 0, 7); ctx.fill();
  },
  vanity(ctx, f, rand) {
    base(ctx, f, '#15100c', 3, 7, 3, 5, 0.5);
    woodTop(ctx, f.x, f.y, f.w, f.h, 28, 20, 55, rand, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, f.x + 2, f.y + 2, f.w - 4, f.h - 4, 2); ctx.fill();
    ctx.fillStyle = lin(ctx, f.x, f.y, f.x + f.w, f.y, ['#bfc6cc', '#f0f2f3']); ctx.beginPath(); ctx.ellipse(f.x + 17, f.y + 42, 12, 16, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#8a9096'; ctx.beginPath(); ctx.arc(f.x + 17, f.y + 42, 2, 0, 7); ctx.fill();
    brass(ctx, f.x + 6, f.y + 42, 2.2);
  },
  desk(ctx, f, rand) {
    base(ctx, f, '#150e09', 3, 10, 4, 8, 0.6);
    woodTop(ctx, f.x, f.y, f.w, f.h, 20, 44, 21, rand, 3);
    const b = R(f.x + 46, f.y + 10, f.w - 70, f.h - 20);
    fabric(ctx, b, '#2c4036', '#1d2c24', 2, rand);
    rr(ctx, b.x + 2, b.y + 2, b.w - 4, b.h - 4, 1); ctx.strokeStyle = 'rgba(201,161,90,0.7)'; ctx.lineWidth = 0.8; ctx.stroke();
    lamp(ctx, f.x + 24, f.y + 20, 12);
    ctx.save(); ctx.translate(f.x + 78, f.y + 34); ctx.rotate(-0.2); ctx.fillStyle = '#e9e5d8'; ctx.fillRect(-9, -6, 18, 12); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.5; ctx.strokeRect(-9, -6, 18, 12); ctx.restore();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(f.x + 100, f.y + 18); ctx.lineTo(f.x + 114, f.y + 24); ctx.stroke();
  },
  shelfW(ctx, f, rand) { shelf(ctx, f, 'e', rand); },
  shelfE(ctx, f, rand) { shelf(ctx, f, 'w', rand); },
  filing(ctx, f) {
    base(ctx, f, '#2a2d31', 2, 7, 3, 5, 0.5);
    ctx.fillStyle = lin(ctx, f.x, f.y, f.x + f.w, f.y + f.h, ['#6e747b', '#4a4f55']); rr(ctx, f.x, f.y, f.w, f.h, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 0.8; ctx.strokeRect(f.x + 1, f.y + 1, f.w - 2, f.h - 2);
    ctx.fillStyle = '#d6cdb3'; ctx.fillRect(f.x + 8, f.y + 8, 22, 15); ctx.fillStyle = '#b9ad8a'; ctx.fillRect(f.x + 12, f.y + 10, 22, 15);
  },
  armchair(ctx, f, rand) {
    const back = f.id === 'leather' ? 'e' : 'w';
    armchair(ctx, f, back, rand, f.id === 'leather' ? 18 : 205);
  },
  console(ctx, f, rand) {
    base(ctx, f, '#150e09', 2, 5, 2, 4, 0.5);
    woodTop(ctx, f.x, f.y, f.w, f.h, 22, 40, 24, rand, 2);
    brass(ctx, f.x + 12, f.y + 6, 4);
  },
  fridge(ctx, f) {
    base(ctx, f, '#555a60', 4, 9, 4, 6, 0.55);
    ctx.fillStyle = lin(ctx, f.x, f.y, f.x + f.w, f.y + f.h, ['#d4d8dc', '#9aa1a8']); rr(ctx, f.x, f.y, f.w, f.h, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(f.x + f.w - 6, f.y + 6, 2.2, f.h - 12);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(f.x + 4, f.y + 4, f.w - 14, f.h - 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.strokeRect(f.x + 5, f.y + 5, f.w - 16, f.h - 10);
  },
  counter(ctx, f, rand) {
    base(ctx, f, '#16181c', 3, 8, 4, 6, 0.55);
    ctx.fillStyle = lin(ctx, f.x, f.y, f.x + f.w, f.y + f.h, ['#4b5058', '#2c3037']); rr(ctx, f.x, f.y, f.w, f.h, 3); ctx.fill();
    for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},${rand() * 0.18})`; ctx.fillRect(f.x + rand() * f.w, f.y + rand() * f.h, 1, 1); }
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.strokeRect(f.x + 0.5, f.y + 0.5, f.w - 1, f.h - 1);
    // sink
    const sy = f.y + 30;
    for (let i = 0; i < 2; i++) {
      const bw = R(f.x + 5, sy + i * 30, f.w - 11, 27);
      ctx.fillStyle = lin(ctx, bw.x, bw.y, bw.x + bw.w, bw.y + bw.h, ['#9aa3ab', '#d8dde1']); rr(ctx, bw.x, bw.y, bw.w, bw.h, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#5b6168'; ctx.beginPath(); ctx.arc(bw.x + 12, bw.y + 13.5, 2, 0, 7); ctx.fill();
    }
    ctx.fillStyle = lin(ctx, f.x, 0, f.x + 8, 0, ['#e9ecef', '#8a9199']); ctx.fillRect(f.x + 2, sy + 22, 5, 15);
    // stove
    const st = R(f.x + 3, f.y + 110, f.w - 6, 56);
    ctx.fillStyle = lin(ctx, st.x, st.y, st.x + st.w, st.y + st.h, ['#262a2f', '#0d0f12']); rr(ctx, st.x, st.y, st.w, st.h, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.8; ctx.stroke();
    for (const [bx, by, br] of [[st.x + 10, st.y + 14, 7], [st.x + 26, st.y + 14, 5], [st.x + 10, st.y + 41, 5], [st.x + 26, st.y + 41, 7]]) {
      for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(150,150,155,${0.65 - k * 0.2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bx, by, br - k * 2, 0, 7); ctx.stroke(); }
    }
    // vintage radio (disturbance object)
    const rx = f.x + 4, ry = f.y + 176;
    shOn(ctx, 3, 1.5, 2, 0.5); rr(ctx, rx, ry, 30, 18, 3); ctx.fillStyle = '#5a3a22'; ctx.fill(); shOff(ctx);
    woodTop(ctx, rx, ry, 30, 18, 24, 50, 28, rand, 3);
    ctx.fillStyle = '#c9b88a'; ctx.beginPath(); ctx.arc(rx + 9, ry + 9, 5.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#3a2614'; ctx.stroke();
    ctx.strokeStyle = '#3a2614'; ctx.lineWidth = 0.7; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(rx + 17, ry + 4 + k * 3.4); ctx.lineTo(rx + 27, ry + 4 + k * 3.4); ctx.stroke(); }
    brass(ctx, rx + 9, ry + 9, 1.4);
  },
  ktable(ctx, f, rand) {
    base(ctx, f, '#150e09', 6, 10, 4, 7, 0.6);
    woodTop(ctx, f.x, f.y, f.w, f.h, 28, 38, 33, rand, 6);
    ctx.fillStyle = 'rgba(235,228,210,0.85)'; rr(ctx, f.x + 6, f.y + 22, f.w - 12, 16, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,130,90,0.5)'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.fillStyle = '#7e2f33'; ctx.beginPath(); ctx.arc(f.x + 78, f.y + 14, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.arc(f.x + 80, f.y + 12, 2.6, 0, 7); ctx.fill();
  },
  chair(ctx, f, rand) {
    const back = f.id.endsWith('W') ? 'w' : 'e';
    chair(ctx, f, back, rand);
  },
  dtable(ctx, f, rand) {
    base(ctx, f, '#150e09', 5, 11, 5, 8, 0.6);
    woodTop(ctx, f.x, f.y, f.w, f.h, 20, 42, 22, rand, 5);
    ctx.fillStyle = 'rgba(232,224,204,0.82)'; rr(ctx, f.x + 28, f.y + 2, 24, f.h - 4, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,130,90,0.5)'; ctx.lineWidth = 0.6; ctx.stroke();
    for (const [px, py] of [[f.x + 12, f.y + 16], [f.x + 12, f.y + 64], [f.x + 68, f.y + 16], [f.x + 68, f.y + 64]]) {
      ctx.fillStyle = '#efece2'; ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
    }
  },
  sofa(ctx, f, rand) {
    base(ctx, f, '#10181b', 8, 11, 5, 8, 0.6);
    fabric(ctx, f, '#3b5863', '#27404a', 8, rand);
    fabric(ctx, side(f, 'w', 17), '#2e4650', '#223840', 7, rand);
    fabric(ctx, R(f.x + 17, f.y, f.w - 17, 15), '#35505a', '#27404a', 6, rand);
    fabric(ctx, R(f.x + 17, f.y + f.h - 15, f.w - 17, 15), '#35505a', '#27404a', 6, rand);
    const ch = (f.h - 30) / 3;
    for (let i = 0; i < 3; i++) {
      const c = R(f.x + 18, f.y + 15 + i * ch, f.w - 20, ch);
      fabric(ctx, c, '#477181', '#315563', 5, rand);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; rr(ctx, c.x + 2, c.y + 2, c.w - 4, c.h - 4, 4); ctx.stroke();
    }
    brass(ctx, f.x + f.w - 4, f.y + 7.5, 1.8); brass(ctx, f.x + f.w - 4, f.y + f.h - 7.5, 1.8);
    ctx.save(); ctx.translate(f.x + 30, f.y + 26); ctx.rotate(0.5);
    shOn(ctx, 3, 1, 2, 0.4); rr(ctx, -9, -9, 18, 18, 4); ctx.fillStyle = '#7a2f35'; ctx.fill(); shOff(ctx);
    fabric(ctx, R(-9, -9, 18, 18), '#a2444a', '#6e2a30', 4, rand); ctx.restore();
    const th = R(f.x + 20, f.y + f.h - 46, 34, 30); // throw blanket
    ctx.save(); ctx.translate(th.x + 17, th.y + 15); ctx.rotate(-0.12); fabric(ctx, R(-17, -15, 34, 30), '#c2b39a', '#988a74', 3, rand); ctx.restore();
  },
  coffee(ctx, f, rand) {
    base(ctx, f, '#10151a', 4, 8, 3, 6, 0.5);
    woodTop(ctx, f.x, f.y, f.w, f.h, 22, 36, 20, rand, 4);
    rr(ctx, f.x + 3, f.y + 3, f.w - 6, f.h - 6, 3); ctx.fillStyle = lin(ctx, f.x, f.y, f.x + f.w, f.y + f.h, ['rgba(170,200,215,0.55)', 'rgba(90,120,140,0.45)']); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x + 6, f.y + 6); ctx.lineTo(f.x + f.w - 6, f.y + 22); ctx.stroke();
    ctx.fillStyle = '#7b2f2f'; ctx.fillRect(f.x + 7, f.y + 12, 18, 13); ctx.fillStyle = '#d6cfba'; ctx.fillRect(f.x + 7, f.y + 25, 18, 2);
    ctx.fillStyle = '#e8e4da'; ctx.beginPath(); ctx.arc(f.x + 20, f.y + 54, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.arc(f.x + 20, f.y + 54, 3.4, 0, 7); ctx.fill();
  },
  tvunit(ctx, f, rand) {
    base(ctx, f, '#0c0a08', 3, 10, 5, 7, 0.6);
    woodTop(ctx, f.x, f.y, f.w, f.h, 22, 30, 17, rand, 3);
    ctx.fillStyle = '#07090c'; rr(ctx, f.x + 9, f.y + 12, 10, f.h - 24, 2); ctx.fill();
    ctx.fillStyle = lin(ctx, 0, f.y, 0, f.y + f.h, ['rgba(130,190,255,0.0)', 'rgba(150,205,255,0.95)', 'rgba(130,190,255,0.0)']);
    ctx.fillRect(f.x + 6.5, f.y + 14, 2.8, f.h - 28);
    ctx.fillStyle = '#16191d'; ctx.beginPath(); ctx.arc(f.x + 18, f.y + 8, 3.5, 0, 7); ctx.arc(f.x + 18, f.y + f.h - 8, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9a15a'; ctx.fillRect(f.x + f.w - 4, f.y + f.h / 2 - 8, 1.4, 16);
  },
  sideboard(ctx, f, rand) {
    base(ctx, f, '#150e09', 3, 8, 3, 6, 0.55);
    woodTop(ctx, f.x, f.y, f.w, f.h, 22, 40, 23, rand, 3);
    lamp(ctx, f.x + 20, f.y + 14, 10);
    ctx.fillStyle = '#c9a15a'; ctx.fillRect(f.x + 52, f.y + 7, 14, 12); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(f.x + 54, f.y + 9, 10, 8);
    ctx.fillStyle = '#d8d2c0'; ctx.beginPath(); ctx.arc(f.x + 90, f.y + 14, 6, 0, 7); ctx.fill();
  },
  plant(ctx, f, rand) { plant(ctx, f, rand); },
};
function shelf(ctx: Ctx, f: Rect, face: 'e' | 'w', rand: Rnd) {
  base(ctx, f, '#120b07', 2, 10, 5, 7, 0.6);
  woodTop(ctx, f.x, f.y, f.w, f.h, 22, 40, 19, rand, 2);
  const sw = 13;
  const fx = face === 'e' ? f.x + f.w - sw : f.x;
  ctx.fillStyle = '#0d0907'; ctx.fillRect(fx, f.y, sw, f.h);
  const cols = ['#6e2630', '#243a52', '#2f4a36', '#a07d3a', '#4a4a50', '#5c3a2a', '#7b6a4a', '#2c3140'];
  let y = f.y + 2;
  while (y < f.y + f.h - 3) {
    const t = 2.5 + rand() * 3.5, hgt = sw - 2 - rand() * 3;
    ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
    ctx.fillRect(face === 'e' ? fx + 1 + (sw - 2 - hgt) : fx + 1, y, hgt, t);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(face === 'e' ? fx + 1 + (sw - 2 - hgt) : fx + 1, y, hgt, 0.7);
    y += t + 0.4;
  }
  const inner = face === 'e' ? f.x + 3 : f.x + sw + 3;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(inner - 2, f.y + 3, f.w - sw - 4, f.h - 6);
  ctx.fillStyle = 'rgba(210,200,180,0.5)'; ctx.fillRect(inner, f.y + 20 + rand() * 60, 12, 9);
}

// ------------------------------------------------------------ exterior
function grass(ctx: Ctx, rand: Rnd) {
  ctx.fillStyle = lin(ctx, 0, 0, 0, FENCE_Y, ['#3c5f42', '#355a3d']); ctx.fillRect(0, 0, WORLD_W, FENCE_Y + 10);
  for (let i = 0; i < 30; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.035)'; ctx.fillRect(i * 48, 0, 48, FENCE_Y); }
  for (let i = 0; i < 70; i++) {
    const x = rand() * WORLD_W, y = rand() * FENCE_Y, r = 40 + rand() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const c = rand() < 0.5 ? '10,30,16' : '150,190,110';
    g.addColorStop(0, `rgba(${c},0.1)`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.lineWidth = 0.8;
  for (let b = 0; b < 7; b++) {
    ctx.strokeStyle = hsl(95 + b * 6, 38 + b * 3, 26 + b * 4, 0.45); ctx.beginPath();
    for (let i = 0; i < 3800; i++) {
      const x = rand() * WORLD_W, y = rand() * FENCE_Y, l = 3 + rand() * 4;
      ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 3, y - l);
    }
    ctx.stroke();
  }
}
function street(ctx: Ctx, rand: Rnd) {
  const y0 = FENCE_Y;
  ctx.fillStyle = '#6f7274'; ctx.fillRect(0, y0, WORLD_W, 40); // sidewalk
  for (let x = 0; x < WORLD_W; x += 68) {
    ctx.fillStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rand() * 0.05})`; ctx.fillRect(x, y0, 68, 40);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y0, 1, 40);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, y0 + 20, WORLD_W, 0.8);
  ctx.fillStyle = '#a3a39d'; ctx.fillRect(0, y0 + 36, WORLD_W, 8); // curb
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, y0 + 44, WORLD_W, 3);
  ctx.fillStyle = '#2b2d32'; ctx.fillRect(0, y0 + 44, WORLD_W, WORLD_H - y0 - 44);
  for (let i = 0; i < 9000; i++) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},${rand() * 0.12})`; ctx.fillRect(rand() * WORLD_W, y0 + 44 + rand() * (WORLD_H - y0 - 44), 1.3, 1.3); }
  ctx.fillStyle = 'rgba(214,205,160,0.6)';
  for (let x = 10; x < WORLD_W; x += 90) ctx.fillRect(x, 1094, 50, 3.5);
}
function fenceH(ctx: Ctx, x0: number, x1: number, y: number, rand: Rnd) {
  shOn(ctx, 6, 2, 4, 0.5); ctx.fillStyle = '#2a1d13'; ctx.fillRect(x0, y - 4, x1 - x0, 8); shOff(ctx);
  ctx.fillStyle = lin(ctx, 0, y - 4, 0, y + 4, ['#6a4b30', '#4a3322']); ctx.fillRect(x0, y - 4, x1 - x0, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let x = x0; x < x1; x += 7) ctx.fillRect(x, y - 4, 0.8, 8);
  ctx.fillStyle = 'rgba(255,230,190,0.15)'; ctx.fillRect(x0, y - 4, x1 - x0, 1);
  for (let x = x0; x <= x1; x += 90) { ctx.fillStyle = '#3a281a'; ctx.fillRect(x - 4, y - 5, 9, 10); ctx.fillStyle = 'rgba(255,230,190,0.2)'; ctx.fillRect(x - 4, y - 5, 9, 1.5); }
  void rand;
}
function fenceV(ctx: Ctx, x: number, y0: number, y1: number) {
  shOn(ctx, 6, 3, 3, 0.5); ctx.fillStyle = '#2a1d13'; ctx.fillRect(x - 4, y0, 8, y1 - y0); shOff(ctx);
  ctx.fillStyle = lin(ctx, x - 4, 0, x + 4, 0, ['#6a4b30', '#4a3322']); ctx.fillRect(x - 4, y0, 8, y1 - y0);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = y0; y < y1; y += 7) ctx.fillRect(x - 4, y, 8, 0.8);
  for (let y = y0; y <= y1; y += 90) { ctx.fillStyle = '#3a281a'; ctx.fillRect(x - 5, y - 4, 10, 9); }
}
function paverPath(ctx: Ctx, pts: [number, number][], width: number, rand: Rnd) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  shOn(ctx, 4, 0, 1, 0.3);
  ctx.strokeStyle = '#3d3d3a'; ctx.lineWidth = width + 4; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
  shOff(ctx);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    for (let d = 0; d < len; d += 13) {
      for (const off of [-width * 0.33, 0, width * 0.33]) {
        const px = ax + Math.cos(ang) * d + nx * (off + (rand() - 0.5) * 3), py = ay + Math.sin(ang) * d + ny * (off + (rand() - 0.5) * 3);
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang + (rand() - 0.5) * 0.2);
        const w = 11 + rand() * 4, h = 9 + rand() * 4;
        ctx.fillStyle = hsl(40, 5 + rand() * 6, 40 + rand() * 12); rr(ctx, -w / 2, -h / 2, w, h, 2.5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(-w / 2 + 1, -h / 2 + 1, w - 2, 1);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}
function hedge(ctx: Ctx, r: Rect, rand: Rnd) {
  shOn(ctx, 9, 4, 7, 0.55); rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.fillStyle = '#1b3320'; ctx.fill(); shOff(ctx);
  ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.clip();
  ctx.fillStyle = '#21402a'; ctx.fillRect(r.x, r.y, r.w, r.h);
  const n = Math.floor((r.w * r.h) / 22);
  for (let i = 0; i < n; i++) {
    const x = r.x + rand() * r.w, y = r.y + rand() * r.h, rad = 3.5 + rand() * 4.5;
    const l = 20 + rand() * 18 + (1 - (y - r.y) / r.h) * 6;
    ctx.fillStyle = hsl(118 + rand() * 20, 42, l); ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(190,240,170,0.12)'; ctx.beginPath(); ctx.arc(x - 1, y - 1.5, rad * 0.5, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function tree(ctx: Ctx, cx: number, cy: number, rad: number, rand: Rnd) {
  shOn(ctx, 16, 12, 16, 0.5); ctx.fillStyle = '#10200f'; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fill(); shOff(ctx);
  ctx.fillStyle = '#1a3319'; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fill();
  for (let i = 0; i < 190; i++) {
    const a = rand() * 7, d = Math.sqrt(rand()) * (rad - 6);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, r = 7 + rand() * 11;
    const lightness = 17 + rand() * 14 + (1 - (y - (cy - rad)) / (rad * 2)) * 10 + (1 - (x - (cx - rad)) / (rad * 2)) * 6;
    ctx.fillStyle = hsl(105 + rand() * 30, 40, lightness); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.arc(x + 2, y + 3, r * 0.8, 0.2, 3.3); ctx.fill();
  }
  const g = ctx.createRadialGradient(cx - rad * 0.4, cy - rad * 0.45, 0, cx, cy, rad);
  g.addColorStop(0, 'rgba(200,255,170,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fill();
}
function flowerbed(ctx: Ctx, r: Rect, rand: Rnd) {
  shOn(ctx, 4, 1, 2, 0.4); rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fillStyle = '#2a1d15'; ctx.fill(); shOff(ctx);
  ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.clip();
  for (let i = 0; i < r.w * r.h / 14; i++) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '90,60,40' : '20,12,8'},${0.3 + rand() * 0.4})`; ctx.fillRect(r.x + rand() * r.w, r.y + rand() * r.h, 1.6, 1.6); }
  const n = Math.floor(r.w * r.h / 90);
  for (let i = 0; i < n; i++) {
    const x = r.x + 4 + rand() * (r.w - 8), y = r.y + 4 + rand() * (r.h - 8);
    ctx.fillStyle = hsl(120, 38, 20 + rand() * 12); ctx.beginPath(); ctx.arc(x, y, 5 + rand() * 3, 0, 7); ctx.fill();
    const col = ['#d9c8d0', '#b79ac0', '#e6dcc0', '#c97a86'][Math.floor(rand() * 4)];
    for (let k = 0; k < 5; k++) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + (rand() - 0.5) * 6, y + (rand() - 0.5) * 6, 1.4, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function van(ctx: Ctx, rand: Rnd) {
  const x = 700, y = 1018, w = 176, h = 74;
  shOn(ctx, 14, 6, 10, 0.6); rr(ctx, x, y, w, h, 14); ctx.fillStyle = '#111'; ctx.fill(); shOff(ctx);
  ctx.fillStyle = lin(ctx, x, y, x, y + h, ['#454952', '#2b2e35', '#3c4048']); rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.2; ctx.stroke();
  // roof panel
  rr(ctx, x + 36, y + 7, w - 46, h - 14, 8); ctx.fillStyle = lin(ctx, x, y, x + w, y + h, ['#53575f', '#34373e']); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1.5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 50 + i * 22, y + 10); ctx.lineTo(x + 50 + i * 22, y + h - 10); ctx.stroke(); }
  // windshield + hood
  ctx.fillStyle = lin(ctx, x, y, x + 36, y, ['#0e1218', '#2c3a4c']); rr(ctx, x + 14, y + 6, 24, h - 12, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(x + 18, y + 8); ctx.lineTo(x + 28, y + 8); ctx.lineTo(x + 22, y + h - 8); ctx.lineTo(x + 18, y + h - 8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; rr(ctx, x + 3, y + 4, 12, h - 8, 5); ctx.stroke();
  // headlights, tail lights, mirrors
  for (const dy of [9, h - 9]) { ctx.fillStyle = '#f3ecd0'; ctx.beginPath(); ctx.arc(x + 4, y + dy, 3, 0, 7); ctx.fill(); ctx.fillStyle = '#a02828'; ctx.fillRect(x + w - 3, y + dy - 3, 3, 6); }
  ctx.fillStyle = '#1a1c20'; ctx.fillRect(x + 36, y - 3, 7, 4); ctx.fillRect(x + 36, y + h - 1, 7, 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(x + w - 10, y + 4); ctx.lineTo(x + w - 10, y + h - 4); ctx.stroke();
  brass(ctx, x + w - 22, y + h / 2, 5); ctx.fillStyle = '#2b2e35'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('HH', x + w - 22, y + h / 2 + 2.2);
  void rand;
}
function shed(ctx: Ctx, r: Rect, rand: Rnd) {
  shOn(ctx, 10, 6, 9, 0.55); ctx.fillStyle = '#111'; ctx.fillRect(r.x, r.y, r.w, r.h); shOff(ctx);
  ctx.fillStyle = lin(ctx, r.x, r.y, r.x, r.y + r.h, ['#4b4d52', '#35373c']); ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.8;
  for (let y = r.y + 5; y < r.y + r.h; y += 5) { ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); ctx.stroke(); }
  for (let i = 0; i < 300; i++) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},${rand() * 0.1})`; ctx.fillRect(r.x + rand() * r.w, r.y + rand() * r.h, 3, 1.5); }
  ctx.fillStyle = '#26282c'; ctx.fillRect(r.x, r.y + r.h / 2 - 2, r.w, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(r.x, r.y + r.h / 2 - 2, r.w, 1);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
}

// ------------------------------------------------------------ walls / windows / doors
function wallsPass(ctx: Ctx, rand: Rnd) {
  shOn(ctx, 9, 3, 5, 0.65); ctx.fillStyle = '#2e3036';
  for (const w of WALLS) ctx.fillRect(w.x, w.y, w.w, w.h);
  shOff(ctx);
  for (const w of WALLS) {
    const horiz = w.w >= w.h, ext = Math.min(w.w, w.h) > 12;
    const stops = ext ? ['#6b6e76', '#52555c', '#3c3f45'] : ['#62656d', '#4a4d54', '#383b41'];
    ctx.fillStyle = horiz ? lin(ctx, 0, w.y, 0, w.y + w.h, stops) : lin(ctx, w.x, 0, w.x + w.w, 0, stops);
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    if (horiz) for (let x = w.x; x < w.x + w.w; x += 3) ctx.fillRect(x, w.y, 0.6, w.h); else for (let y = w.y; y < w.y + w.h; y += 3) ctx.fillRect(w.x, y, w.w, 0.6);
    // cap highlight + baseboards
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    if (horiz) { ctx.fillRect(w.x, w.y, w.w, 0.9); } else { ctx.fillRect(w.x, w.y, 0.9, w.h); }
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    if (horiz) ctx.fillRect(w.x, w.y + w.h - 0.9, w.w, 0.9); else ctx.fillRect(w.x + w.w - 0.9, w.y, 0.9, w.h);
    // skirting board hint (inner edges)
    ctx.fillStyle = 'rgba(205,195,170,0.3)';
    if (horiz) { ctx.fillRect(w.x, w.y - 1.5, w.w, 1.5); ctx.fillRect(w.x, w.y + w.h, w.w, 1.5); } else { ctx.fillRect(w.x - 1.5, w.y, 1.5, w.h); ctx.fillRect(w.x + w.w, w.y, 1.5, w.h); }
  }
  void rand;
}
function doorFrames(ctx: Ctx) {
  for (const d of DOORS) {
    const g = doorGeom(d);
    ctx.fillStyle = lin(ctx, g.rect.x, 0, g.rect.x + g.rect.w, 0, ['#8e6d34', '#e0bd72', '#8e6d34']);
    ctx.fillRect(g.rect.x, d.y - 1.4, g.rect.w, 2.8); // brass threshold
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(g.rect.x - 2, d.y - 8, 3, 16); ctx.fillRect(g.rect.x + g.rect.w - 1, d.y - 8, 3, 16);
  }
  // archway trims
  ctx.fillStyle = '#7a6a4c';
  for (const [x, y, w, h] of [[760, 515, 3, 10], [897, 515, 3, 10], [595, 637, 10, 3], [595, 720, 10, 3]]) ctx.fillRect(x, y, w, h);
}
function windows(ctx: Ctx) {
  for (const w of WINDOWS) {
    const horiz = w.o === 'h';
    const lx = horiz ? w.x - w.len / 2 : w.x - 7, ly = horiz ? w.y - 7 : w.y - w.len / 2;
    const lw = horiz ? w.len : 14, lh = horiz ? 14 : w.len;
    ctx.fillStyle = '#d9d3c3'; ctx.fillRect(lx - 1, ly - 1, lw + 2, lh + 2);
    const gx = horiz ? lx + 2 : lx + 4, gy = horiz ? ly + 4 : ly + 2, gw = horiz ? lw - 4 : lw - 8, gh = horiz ? lh - 8 : lh - 4;
    ctx.fillStyle = w.frost ? lin(ctx, gx, gy, gx + gw, gy + gh, ['#b9c6d2', '#8ea0b2'])
      : lin(ctx, gx, gy, horiz ? gx : gx + gw, horiz ? gy + gh : gy, ['#8fb0d2', '#2e4764']);
    ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; // reflection
    ctx.beginPath();
    if (horiz) { ctx.moveTo(gx + 6, gy); ctx.lineTo(gx + 20, gy); ctx.lineTo(gx + 12, gy + gh); ctx.lineTo(gx, gy + gh); } else { ctx.moveTo(gx, gy + 6); ctx.lineTo(gx, gy + 20); ctx.lineTo(gx + gw, gy + 12); ctx.lineTo(gx + gw, gy); }
    ctx.fill();
    ctx.strokeStyle = '#d9d3c3'; ctx.lineWidth = 1.6; ctx.beginPath();
    const n = Math.max(1, Math.round(w.len / 40));
    for (let i = 1; i < n; i++) { if (horiz) { ctx.moveTo(lx + (lw / n) * i, ly); ctx.lineTo(lx + (lw / n) * i, ly + lh); } else { ctx.moveTo(lx, ly + (lh / n) * i); ctx.lineTo(lx + lw, ly + (lh / n) * i); } }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.8; ctx.strokeRect(lx - 1, ly - 1, lw + 2, lh + 2);
  }
  // curtains (interior side)
  const curtain = (x: number, y: number, w: number, h: number, c0: string, c1: string) => {
    ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [c0, c1]); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.7; ctx.beginPath();
    if (w > h) for (let i = x; i < x + w; i += 4) { ctx.moveTo(i, y); ctx.lineTo(i, y + h); } else for (let i = y; i < y + h; i += 4) { ctx.moveTo(x, i); ctx.lineTo(x + w, i); }
    ctx.stroke();
  };
  shOn(ctx, 4, 1, 2, 0.4);
  curtain(335, 168, 90, 6, '#6b2c33', '#4a1d23');
  curtain(248, 222, 6, 80, '#6b2c33', '#4a1d23');
  curtain(944, 168, 112, 6, '#3d4a3f', '#27322a');
  curtain(248, 615, 6, 80, '#6a5a3a', '#4a3e26');
  curtain(750, 787, 100, 6, '#3d4a5a', '#28323f');
  curtain(1095, 787, 70, 6, '#3d4a5a', '#28323f');
  shOff(ctx);
}

// ------------------------------------------------------------ master bake
export function bakeWorld(): HTMLCanvasElement {
  const c = mk(WORLD_W * S, WORLD_H * S);
  const ctx = c.getContext('2d')!;
  ctx.scale(S, S);
  const rand = rng(1337);
  grass(ctx, rand);
  street(ctx, rand);
  flowerbed(ctx, R(198, 300, 32, 330), rand);
  flowerbed(ctx, R(1210, 170, 30, 250), rand);
  flowerbed(ctx, R(300, 124, 520, 26), rand);
  paverPath(ctx, [[620, 984], [620, 892], [430, 872], [420, 818]], 34, rand);
  paverPath(ctx, [[620, 892], [995, 872], [1000, 818]], 34, rand);
  // stoops
  for (const s of [R(956, 804, 88, 52), R(382, 804, 76, 40)]) {
    shOn(ctx, 6, 2, 4, 0.5); ctx.fillStyle = '#6b6d6f'; ctx.fillRect(s.x, s.y, s.w, s.h); shOff(ctx);
    ctx.fillStyle = lin(ctx, s.x, s.y, s.x, s.y + s.h, ['#8d8f90', '#707274']); ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
    ctx.beginPath(); ctx.moveTo(s.x, s.y + s.h - 8); ctx.lineTo(s.x + s.w, s.y + s.h - 8); ctx.stroke();
  }
  rug(ctx, R(976, 806, 48, 28), '#5a4630', '#7a6240', '#3a2c1c', rand);
  rug(ctx, R(396, 806, 48, 26), '#5a4630', '#7a6240', '#3a2c1c', rand);
  // fences
  fenceH(ctx, 44, GATE_X0 - 4, FENCE_Y, rand); fenceH(ctx, GATE_X1 + 4, 1396, FENCE_Y, rand);
  fenceH(ctx, 44, 1396, 48, rand); fenceV(ctx, 48, 44, FENCE_Y + 4); fenceV(ctx, 1392, 44, FENCE_Y + 4);
  for (const gx of [GATE_X0 - 4, GATE_X1 + 4]) { ctx.fillStyle = '#2f2118'; ctx.fillRect(gx - 5, FENCE_Y - 6, 10, 12); brass(ctx, gx, FENCE_Y, 3.4); }
  shed(ctx, R(70, 62, 100, 70), rand);
  // house cast shadow on the lawn
  shOn(ctx, 16, 9, 13, 0.6); ctx.fillStyle = '#000'; ctx.fillRect(HOUSE.x - 7, HOUSE.y - 7, HOUSE.w + 14, HOUSE.h + 14); shOff(ctx);
  // floors
  const room = (id: string) => ROOMS.find((r) => r.id === id)!.rect;
  planks(ctx, room('bedroom'), 28, 36, 36, 13, rand);
  planks(ctx, room('hall'), 22, 30, 26, 11, rand);
  tiles(ctx, room('bath'), 20, '#a4b6be', '#93a7b0', '#4d5a63', rand, false);
  tiles(ctx, room('kitchen'), 25, '#d3cbb9', '#3a3d44', '#22242a', rand, true);
  planks(ctx, room('living'), 30, 30, 33, 14, rand);
  planks(ctx, room('study'), 18, 34, 25, 12, rand);
  // rugs
  rug(ctx, R(258, 244, 200, 168), '#3b4458', '#5b2f36', '#c9a15a', rand);
  rug(ctx, R(262, 462, 902, 36), '#5a2a30', '#3d1c21', '#c9a15a', rand);
  rug(ctx, R(876, 572, 268, 186), '#2d3d49', '#1f2c36', '#c9a15a', rand);
  rug(ctx, R(884, 244, 224, 152), '#52332c', '#34201c', '#c9a15a', rand);
  rug(ctx, R(698, 306, 66, 44), '#d8d3c4', '#b8b2a0', '#9a937f', rand);
  rug(ctx, R(640, 548, 150, 124), '#d1cbbb', '#a8a18d', '#8a836f', rand);
  // walls (below furniture so furniture overlaps their edges naturally)
  wallsPass(ctx, rand);
  doorFrames(ctx);
  // furniture
  for (const f of FURN) {
    const p = painters[f.kind];
    if (p) p(ctx, f, rand);
  }
  // desk chair + extras
  chair(ctx, R(996, 240, 36, 36), 'n', rand);
  windows(ctx);
  // exterior greenery on top
  for (const h of [R(250, 812, 120, 24), R(480, 812, 140, 24), R(700, 812, 200, 24), R(1060, 812, 130, 24)]) hedge(ctx, h, rand);
  van(ctx, rand);
  // street lamps
  for (const lx of [250, 760, 1180]) {
    ctx.strokeStyle = '#1c1d21'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx, FENCE_Y + 40); ctx.lineTo(lx, 1004); ctx.stroke();
    shOn(ctx, 5, 2, 3, 0.5); ctx.fillStyle = '#26282d'; ctx.beginPath(); ctx.arc(lx, 1004, 9, 0, 7); ctx.fill(); shOff(ctx);
    ctx.fillStyle = '#ffeab5'; ctx.beginPath(); ctx.arc(lx, 1004, 5, 0, 7); ctx.fill();
  }
  for (const [tx, ty, tr] of [[120, 260, 66], [1320, 270, 62], [130, 710, 64], [1330, 730, 68], [172, 900, 58], [1292, 890, 60]]) tree(ctx, tx, ty, tr, rand);
  return c;
}

// ------------------------------------------------------------ lighting
function lightRegion(ctx: Ctx, x: number, y: number) {
  const rm = roomAt(x, y);
  ctx.beginPath();
  if (rm) { ctx.rect(rm.rect.x, rm.rect.y, rm.rect.w, rm.rect.h); ctx.clip(); }
  else { ctx.rect(0, 0, WORLD_W, WORLD_H); ctx.rect(HOUSE.x, HOUSE.y, HOUSE.w, HOUSE.h); ctx.clip('evenodd'); }
}
function beamPoly(w: (typeof WINDOWS)[number]) {
  const horiz = w.o === 'h';
  const inward = horiz ? (w.y < 480 ? 1 : -1) : (w.x < 700 ? 1 : -1);
  const L = 150, skew = 55;
  const a = horiz ? [w.x - w.len / 2, w.y] : [w.x, w.y - w.len / 2];
  const b = horiz ? [w.x + w.len / 2, w.y] : [w.x, w.y + w.len / 2];
  const d = horiz ? [skew, inward * L] : [inward * L, skew];
  const pts: [number, number][] = [[a[0], a[1]], [b[0], b[1]], [b[0] + d[0], b[1] + d[1]], [a[0] + d[0], a[1] + d[1]]];
  return { pts, a, d, inward, horiz };
}
export function bakeLightmap(): HTMLCanvasElement {
  const L = 0.5;
  const c = mk(WORLD_W * L, WORLD_H * L);
  const ctx = c.getContext('2d')!;
  ctx.scale(L, L);
  ctx.fillStyle = 'rgb(122,146,198)'; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  ctx.fillStyle = 'rgb(98,116,160)'; ctx.fillRect(0, FENCE_Y + 40, WORLD_W, WORLD_H);
  ctx.fillStyle = 'rgb(48,54,84)';
  for (const r of ROOMS) ctx.fillRect(r.rect.x, r.rect.y, r.rect.w, r.rect.h);
  ctx.fillStyle = 'rgb(40,46,74)'; ctx.fillRect(240, 440, 960, 80); // hallway is the darkest
  ctx.fillStyle = 'rgb(112,120,152)';
  for (const w of EXT_WALLS) ctx.fillRect(w.x, w.y, w.w, w.h);
  ctx.fillStyle = 'rgb(86,92,122)';
  for (const w of INT_WALLS) ctx.fillRect(w.x, w.y, w.w, w.h);
  ctx.globalCompositeOperation = 'lighter';
  for (const l of LIGHTS) {
    ctx.save(); lightRegion(ctx, l.x, l.y);
    const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    const [r, gg, b] = l.c;
    g.addColorStop(0, `rgba(${r},${gg},${b},${l.i})`); g.addColorStop(0.45, `rgba(${r},${gg},${b},${l.i * 0.5})`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    ctx.fillStyle = g; ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); ctx.restore();
  }
  for (const w of WINDOWS) {
    const bp = beamPoly(w);
    const tx = bp.horiz ? w.x : w.x + bp.inward * 20, ty = bp.horiz ? w.y + bp.inward * 20 : w.y;
    ctx.save(); lightRegion(ctx, tx, ty);
    const g = ctx.createLinearGradient(bp.a[0], bp.a[1], bp.a[0] + bp.d[0], bp.a[1] + bp.d[1]);
    g.addColorStop(0, 'rgba(120,150,210,0.42)'); g.addColorStop(1, 'rgba(120,150,210,0)');
    ctx.fillStyle = g; ctx.beginPath(); bp.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over';
  const vg = ctx.createRadialGradient(WORLD_W / 2, WORLD_H * 0.45, 380, WORLD_W / 2, WORLD_H * 0.45, 900);
  vg.addColorStop(0, 'rgba(0,0,10,0)'); vg.addColorStop(1, 'rgba(0,0,12,0.45)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  return c;
}
export function bakeGlow(): HTMLCanvasElement {
  const L = 0.5;
  const c = mk(WORLD_W * L, WORLD_H * L);
  const ctx = c.getContext('2d')!;
  ctx.scale(L, L);
  ctx.globalCompositeOperation = 'lighter';
  for (const l of LIGHTS) {
    if (l.tv) continue;
    ctx.save(); lightRegion(ctx, l.x, l.y);
    const [r, g, b] = l.c;
    const rg = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.8);
    rg.addColorStop(0, `rgba(${r},${g},${b},${0.2 * l.i})`); rg.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = rg; ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    if (l.lamp) {
      const core = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, 26);
      core.addColorStop(0, `rgba(255,236,190,${0.55 * l.i})`); core.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = core; ctx.fillRect(l.x - 26, l.y - 26, 52, 52);
    }
    ctx.restore();
  }
  for (const w of WINDOWS) {
    const bp = beamPoly(w);
    const tx = bp.horiz ? w.x : w.x + bp.inward * 20, ty = bp.horiz ? w.y + bp.inward * 20 : w.y;
    ctx.save(); lightRegion(ctx, tx, ty);
    const g = ctx.createLinearGradient(bp.a[0], bp.a[1], bp.a[0] + bp.d[0], bp.a[1] + bp.d[1]);
    g.addColorStop(0, 'rgba(150,180,240,0.14)'); g.addColorStop(1, 'rgba(150,180,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); bp.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  return c;
}
