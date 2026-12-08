import Phaser from 'phaser';
import { mk, rng, type Ctx } from './world';

const CS = 3; // character supersampling
export const FR = 56; // frame size in world units
const FP = FR * CS;

function capsule(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, w: number, fill: string | CanvasGradient) {
  ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}
function ell(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, stroke?: string) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.7; ctx.stroke(); }
}
function rg(ctx: Ctx, x: number, y: number, r: number, c0: string, c1: string) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, c0); g.addColorStop(1, c1); return g;
}

function thief(ctx: Ctx, phase: number, stride: number, arm: number, lean: number) {
  const s = Math.sin(phase * Math.PI * 2);
  const fl = { x: s * stride, y: -6.5 }, fr = { x: -s * stride, y: 6.5 };
  for (const f of [fl, fr]) capsule(ctx, 0, f.y * 0.6, f.x, f.y, 8.5, '#17181c');
  for (const f of [fl, fr]) {
    ell(ctx, f.x + 3, f.y, 7.4, 4.8, rg(ctx, f.x + 3, f.y, 7, '#3b3d44', '#0d0e11'), 'rgba(0,0,0,0.6)');
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(f.x + 4, f.y - 1.4, 4.2, 1.6, 0, 3.4, 6); ctx.stroke();
  }
  // arms (behind torso)
  const hl = { x: lean * 0.4 - s * arm + 2, y: -17.5 }, hr = { x: lean * 0.4 + s * arm + 2, y: 17.5 };
  capsule(ctx, lean * 0.4, -14, hl.x, hl.y, 7.4, '#2b2d34');
  capsule(ctx, lean * 0.4, 14, hr.x, hr.y, 7.4, '#2b2d34');
  for (const h of [hl, hr]) ell(ctx, h.x + 1.5, h.y + Math.sign(h.y) * 1, 3.5, 3.1, rg(ctx, h.x, h.y, 4, '#34353b', '#0e0f12'), 'rgba(0,0,0,0.5)');
  // torso
  const tx = lean * 0.5;
  const tg = ctx.createLinearGradient(0, -18, 0, 18);
  tg.addColorStop(0, '#202227'); tg.addColorStop(0.5, '#3a3d45'); tg.addColorStop(1, '#202227');
  ctx.fillStyle = tg; ctx.beginPath(); ctx.roundRect(tx - 8.5, -17, 17, 34, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(tx - 6, -14.5); ctx.quadraticCurveTo(tx + 1, -17, tx + 7, -13); ctx.moveTo(tx - 6, 14.5); ctx.quadraticCurveTo(tx + 1, 17, tx + 7, 13); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(tx - 7, 0); ctx.lineTo(tx + 6, 0); ctx.stroke();
  // hood / collar
  ell(ctx, tx - 3.5, 0, 6.5, 10.5, rg(ctx, tx - 3, 0, 10, '#33353c', '#14151a'), 'rgba(0,0,0,0.6)');
  // satchel
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 3 * CS; ctx.shadowOffsetX = 1 * CS; ctx.shadowOffsetY = 1.5 * CS;
  ctx.fillStyle = '#4a4b50'; ctx.beginPath(); ctx.roundRect(tx - 17, -9.5, 13, 19, 3); ctx.fill(); ctx.restore();
  ctx.fillStyle = lin3(ctx, tx - 17, tx - 4); ctx.beginPath(); ctx.roundRect(tx - 17, -9.5, 13, 19, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 0.7; ctx.stroke();
  ctx.strokeStyle = 'rgba(210,200,180,0.35)'; ctx.setLineDash([1.5, 1.2]); ctx.beginPath(); ctx.roundRect(tx - 15.5, -8, 10, 16, 2); ctx.stroke(); ctx.setLineDash([]);
  for (const by of [-4.5, 4.5]) { ctx.fillStyle = '#d4ad63'; ctx.fillRect(tx - 7.8, by - 1.4, 3, 2.8); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(tx - 7.8, by - 1.4, 3, 0.7); }
  // head — beanie
  const hx = lean + 3;
  ell(ctx, hx, 0, 8.8, 8.8, 'rgba(0,0,0,0.35)');
  ell(ctx, hx, 0, 8.6, 8.6, rg(ctx, hx, 0, 9, '#3a3c44', '#0e0f13'), 'rgba(0,0,0,0.7)');
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 0.6;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * 2, Math.sin(a) * 2); ctx.lineTo(hx + Math.cos(a) * 8.2, Math.sin(a) * 8.2); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hx, 0, 5.3, 0, 7); ctx.stroke();
  // face glimpse + brass pin
  ctx.fillStyle = '#b98f6f'; ctx.beginPath(); ctx.arc(hx, 0, 8.7, -0.55, 0.55); ctx.arc(hx - 1.5, 0, 7.2, 0.55, -0.55, true); ctx.fill();
  ctx.fillStyle = '#d4ad63'; ctx.beginPath(); ctx.arc(hx + 3.2, -5.2, 1.3, 0, 7); ctx.fill();
}
function lin3(ctx: Ctx, x0: number, x1: number) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, '#2a2b30'); g.addColorStop(1, '#4b4d54'); return g;
}

function resident(ctx: Ctx, phase: number, stride: number, arm: number) {
  const s = Math.sin(phase * Math.PI * 2);
  const fl = { x: s * stride, y: -6.5 }, fr = { x: -s * stride, y: 6.5 };
  for (const f of [fl, fr]) capsule(ctx, 0, f.y * 0.6, f.x, f.y, 9, '#40485c');
  for (const f of [fl, fr]) ell(ctx, f.x + 3, f.y, 7, 4.4, rg(ctx, f.x + 3, f.y, 7, '#8a6240', '#4a3220'), 'rgba(0,0,0,0.55)');
  // robe hem
  ell(ctx, -3, 0, 11.5, 18, rg(ctx, -3, 0, 18, '#6a2830', '#3c1419'), 'rgba(0,0,0,0.5)');
  const hl = { x: 1 - s * arm + 2, y: -19.5 }, hr = { x: 1 + s * arm + 2, y: 19.5 };
  capsule(ctx, 0, -15, hl.x, hl.y, 9.2, '#7a2f38'); capsule(ctx, 0, 15, hr.x, hr.y, 9.2, '#7a2f38');
  for (const h of [hl, hr]) ell(ctx, h.x + 1.5, h.y + Math.sign(h.y) * 1.2, 3.6, 3.2, rg(ctx, h.x, h.y, 4, '#dcb28f', '#a67a58'), 'rgba(0,0,0,0.4)');
  const tg = ctx.createLinearGradient(0, -20, 0, 20);
  tg.addColorStop(0, '#5c2229'); tg.addColorStop(0.5, '#8a3a43'); tg.addColorStop(1, '#5c2229');
  ctx.fillStyle = tg; ctx.beginPath(); ctx.roundRect(-9.5, -19, 19, 38, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 0.9; ctx.stroke();
  // plaid hint
  ctx.strokeStyle = 'rgba(255,220,200,0.09)'; ctx.lineWidth = 0.7; ctx.beginPath();
  for (let y = -17; y < 18; y += 4) { ctx.moveTo(-8, y); ctx.lineTo(8, y); }
  for (let x = -8; x < 9; x += 4) { ctx.moveTo(x, -18); ctx.lineTo(x, 18); }
  ctx.stroke();
  // belt
  ctx.strokeStyle = '#2b1216'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(3, -18); ctx.lineTo(3, 18); ctx.stroke();
  ctx.fillStyle = '#2b1216'; ctx.beginPath(); ctx.ellipse(3, 14, 2.6, 3.2, 0, 0, 7); ctx.fill();
  // collar
  ctx.strokeStyle = '#a24c55'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-3, -15); ctx.quadraticCurveTo(7, 0, -3, 15); ctx.stroke();
  // head
  ell(ctx, 2, 0, 9.4, 9.4, 'rgba(0,0,0,0.3)');
  ell(ctx, 2.8, 0, 8.8, 9, rg(ctx, 3, 0, 9, '#cfcfd3', '#8f8f96'), 'rgba(0,0,0,0.5)');
  ell(ctx, 1.6, 0, 4.8, 5.8, rg(ctx, 1.6, 0, 6, '#e1b697', '#bb8a69'));
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.5;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; ctx.beginPath(); ctx.moveTo(2.8 + Math.cos(a) * 6, Math.sin(a) * 6.2); ctx.lineTo(2.8 + Math.cos(a) * 8.4, Math.sin(a) * 8.6); ctx.stroke(); }
  for (const ey of [-8.8, 8.8]) ell(ctx, 3.5, ey, 1.6, 2.2, '#c99b7c', 'rgba(0,0,0,0.4)');
}

export function buildCharacters(scene: Phaser.Scene) {
  const cols = 7, rows = 4;
  const c = mk(FP * cols, FP * rows);
  const ctx = c.getContext('2d')!;
  const frames: [string, (x: Ctx) => void][] = [];
  for (let i = 0; i < 8; i++) frames.push([`thief_sneak_${i}`, (x) => thief(x, i / 8, 5, 3.5, 2.5)]);
  for (let i = 0; i < 8; i++) frames.push([`thief_dash_${i}`, (x) => thief(x, i / 8, 10.5, 8.5, 5.5)]);
  frames.push(['thief_idle', (x) => thief(x, 0, 0, 0, 2)]);
  for (let i = 0; i < 8; i++) frames.push([`res_walk_${i}`, (x) => resident(x, i / 8, 8.5, 5.5)]);
  frames.push(['res_idle', (x) => resident(x, 0, 0, 0)]);
  const tex = scene.textures.addCanvas('chars', c)!;
  frames.forEach(([name, fn], i) => {
    const cx = (i % cols) * FP, cy = Math.floor(i / cols) * FP;
    ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, FP, FP); ctx.clip();
    ctx.translate(cx + FP / 2, cy + FP / 2); ctx.scale(CS, CS);
    fn(ctx);
    ctx.restore();
    tex.add(name, 0, cx, cy, FP, FP);
  });
  tex.refresh();
}

// ------------------------------------------------------------ loot, door, icons
const LS = 3;
function lootCanvas(draw: (ctx: Ctx) => void, size = 48): HTMLCanvasElement {
  const c = mk(size * LS, size * LS);
  const ctx = c.getContext('2d')!;
  ctx.scale(LS, LS); ctx.translate(size / 2, size / 2);
  draw(ctx);
  return c;
}
function shadowed(ctx: Ctx, fn: () => void) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 4 * LS; ctx.shadowOffsetX = 1.5 * LS; ctx.shadowOffsetY = 2.5 * LS; fn(); ctx.restore();
}
function brassG(ctx: Ctx, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#f1d58e'); g.addColorStop(0.5, '#c39a4a'); g.addColorStop(1, '#7d5c26'); return g;
}
const ICONS: Record<string, { paths: string[]; rect?: [number, number, number, number, number]; circle?: [number, number, number][] }> = {
  door: { paths: ['M13 4h3a2 2 0 0 1 2 2v14', 'M2 20h3', 'M13 20h9', 'M10 12v.01', 'M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z'] },
  hush: { paths: ['M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z', 'm22 9-6 6', 'm16 9 6 6'] },
  lock: { paths: ['M7 11V7a5 5 0 0 1 10 0v4'], rect: [3, 11, 18, 11, 2] },
  gem: { paths: ['M6 3h12l4 6-10 13L2 9Z', 'M11 3 8 9l4 13 4-13-3-6', 'M2 9h20'] },
  eye: { paths: ['M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0'], circle: [[12, 12, 3]] },
  vol: { paths: ['M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z', 'M16 9a5 5 0 0 1 0 6', 'M19.364 18.364a9 9 0 0 0 0-12.728'] },
  radio: { paths: ['M4.9 19.1C1 15.2 1 8.8 4.9 4.9', 'M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5', 'M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5', 'M19.1 4.9C23 8.8 23 15.1 19.1 19'], circle: [[12, 12, 2]] },
  exit: { paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9'] },
};
export const ICON_KEYS = Object.keys(ICONS);

export function buildProps(scene: Phaser.Scene) {
  const add = (key: string, c: HTMLCanvasElement) => { scene.textures.addCanvas(key, c); };
  const rand = rng(99);

  // soft shadow blob, glow, badge, spark
  { const c = mk(128, 128), x = c.getContext('2d')!; x.translate(64, 64); x.scale(1, 0.78);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 62); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.6, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(-64, -64, 128, 128); add('shadow', c); }
  { const c = mk(256, 256), x = c.getContext('2d')!;
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); add('glow', c); }
  { const c = mk(128, 128), x = c.getContext('2d')!;
    x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 10; x.shadowOffsetY = 4;
    x.fillStyle = 'rgba(16,18,22,0.94)'; x.beginPath(); x.arc(64, 62, 48, 0, 7); x.fill(); x.shadowColor = 'transparent';
    x.strokeStyle = brassG(x, 20, 20, 108, 108); x.lineWidth = 6; x.beginPath(); x.arc(64, 62, 46, 0, 7); x.stroke();
    x.strokeStyle = 'rgba(255,230,170,0.25)'; x.lineWidth = 2; x.beginPath(); x.arc(64, 62, 38, 0, 7); x.stroke();
    add('badge', c); }
  { const c = mk(64, 64), x = c.getContext('2d')!; x.translate(32, 32);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,220,150,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, -30); x.quadraticCurveTo(2, -2, 30, 0); x.quadraticCurveTo(2, 2, 0, 30); x.quadraticCurveTo(-2, 2, -30, 0); x.quadraticCurveTo(-2, -2, 0, -30); x.fill(); add('spark', c); }

  // icons
  for (const [key, ic] of Object.entries(ICONS)) {
    const c = mk(96, 96), x = c.getContext('2d')!;
    x.scale(4, 4); x.strokeStyle = '#f3e4bd'; x.lineWidth = 1.9; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const p of ic.paths) x.stroke(new Path2D(p));
    if (ic.rect) { x.beginPath(); x.roundRect(ic.rect[0], ic.rect[1], ic.rect[2], ic.rect[3], ic.rect[4]); x.stroke(); }
    if (ic.circle) for (const [cx, cy, r] of ic.circle) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
    add('ico_' + key, c);
  }

  // door leaf (pivot at left-middle)
  { const L = 4, w = 72, h = 12, c = mk(w * L, h * L), x = c.getContext('2d')!; x.scale(L, L);
    x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 3 * L; x.shadowOffsetX = 1 * L; x.shadowOffsetY = 2 * L;
    x.fillStyle = '#2a1a10'; x.fillRect(2, 3, 68, 6); x.shadowColor = 'transparent';
    const g = x.createLinearGradient(0, 3, 0, 9); g.addColorStop(0, '#8a6038'); g.addColorStop(0.5, '#6a4526'); g.addColorStop(1, '#3f2815');
    x.fillStyle = g; x.fillRect(2, 3, 68, 6);
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 0.4;
    for (let i = 0; i < 8; i++) { const yy = 3.6 + rand() * 4.8; x.beginPath(); x.moveTo(2, yy); x.lineTo(70, yy + (rand() - 0.5)); x.stroke(); }
    x.strokeStyle = 'rgba(255,225,170,0.35)'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(2, 3.3); x.lineTo(70, 3.3); x.stroke();
    x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 0.6; x.strokeRect(2, 3, 68, 6);
    x.strokeStyle = 'rgba(0,0,0,0.3)'; x.strokeRect(10, 4, 22, 4); x.strokeRect(38, 4, 26, 4);
    x.fillStyle = brassG(x, 0, 0, 0, 12); x.beginPath(); x.arc(63, 6, 1.9, 0, 7); x.fill();
    x.fillRect(3, 2.4, 3, 1.4); x.fillRect(3, 8.2, 3, 1.4); add('door_leaf', c); }

  // loot
  add('loot_wallet', lootCanvas((c) => {
    c.rotate(-0.3);
    shadowed(c, () => { c.fillStyle = '#4a2c18'; c.beginPath(); c.roundRect(-11, -8, 22, 16, 3); c.fill(); });
    c.fillStyle = '#7fa285'; c.fillRect(-6, -10, 11, 4);
    const g = c.createLinearGradient(-11, -8, 11, 8); g.addColorStop(0, '#7a4a2a'); g.addColorStop(1, '#3d2412');
    c.fillStyle = g; c.beginPath(); c.roundRect(-11, -8, 22, 16, 3); c.fill();
    c.strokeStyle = 'rgba(224,190,120,0.7)'; c.lineWidth = 0.6; c.setLineDash([1.4, 1.1]); c.beginPath(); c.roundRect(-9.2, -6.3, 18.4, 12.6, 2); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 8); c.stroke();
    c.fillStyle = brassG(c, 5, -2, 9, 2); c.beginPath(); c.arc(7.4, 0, 1.6, 0, 7); c.fill();
  }));
  add('loot_jewel', lootCanvas((c) => {
    shadowed(c, () => { c.fillStyle = '#2a1410'; c.beginPath(); c.roundRect(-14, -10, 28, 20, 3); c.fill(); });
    const g = c.createLinearGradient(-14, -10, 14, 10); g.addColorStop(0, '#6a2e22'); g.addColorStop(1, '#341610');
    c.fillStyle = g; c.beginPath(); c.roundRect(-14, -10, 28, 20, 3); c.fill();
    c.strokeStyle = brassG(c, -14, -10, 14, 10); c.lineWidth = 1.2; c.strokeRect(-14, -10, 28, 20); c.lineWidth = 0.7; c.strokeRect(-10.5, -6.5, 21, 13);
    c.fillStyle = brassG(c, -3, 7, 3, 11); c.fillRect(-3, 7.5, 6, 3);
    const gg = c.createRadialGradient(-1, -1.5, 0, 0, 0, 4.5); gg.addColorStop(0, '#ffb0b8'); gg.addColorStop(0.5, '#c0213a'); gg.addColorStop(1, '#5a0c1a');
    c.fillStyle = gg; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 0); c.lineTo(0, 5); c.lineTo(-4, 0); c.closePath(); c.fill();
    c.strokeStyle = brassG(c, -5, -5, 5, 5); c.lineWidth = 0.8; c.stroke();
  }));
  add('loot_cutlery', lootCanvas((c) => {
    shadowed(c, () => { c.fillStyle = '#3a2416'; c.beginPath(); c.roundRect(-17, -11, 34, 22, 3); c.fill(); });
    const g = c.createLinearGradient(-17, -11, 17, 11); g.addColorStop(0, '#6a4528'); g.addColorStop(1, '#3a2416');
    c.fillStyle = g; c.beginPath(); c.roundRect(-17, -11, 34, 22, 3); c.fill();
    c.fillStyle = '#243d33'; c.beginPath(); c.roundRect(-14, -8, 28, 16, 2); c.fill();
    for (let i = 0; i < 6; i++) {
      const y = -6.5 + i * 2.6, sg = c.createLinearGradient(0, y - 1, 0, y + 1);
      sg.addColorStop(0, '#f4f6f8'); sg.addColorStop(1, '#8c949c');
      c.fillStyle = sg; c.beginPath(); c.roundRect(-12, y - 0.9, 24, 1.8, 0.9); c.fill();
      c.beginPath(); c.ellipse(i % 2 ? 11 : -11, y, 2.2, 1.1, 0, 0, 7); c.fill();
    }
    c.fillStyle = brassG(c, -2, -11, 2, -8); c.fillRect(-2, -10.5, 4, 2);
  }));
  add('loot_candles', lootCanvas((c) => {
    for (const [x, y] of [[-8, 5], [8, -5]]) {
      shadowed(c, () => { c.fillStyle = '#6a4f22'; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); });
      c.fillStyle = brassG(c, x - 6, y - 6, x + 6, y + 6); c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill();
      c.strokeStyle = 'rgba(80,55,20,0.7)'; c.lineWidth = 0.6; c.stroke();
      c.strokeStyle = 'rgba(255,240,190,0.55)'; c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.stroke();
      c.fillStyle = '#efe6cc'; c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill();
      const fg = c.createRadialGradient(x, y, 0, x, y, 3.2); fg.addColorStop(0, 'rgba(255,250,200,1)'); fg.addColorStop(0.5, 'rgba(255,170,60,0.9)'); fg.addColorStop(1, 'rgba(255,120,30,0)');
      c.fillStyle = fg; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill();
    }
  }));
  add('loot_clock', lootCanvas((c) => {
    shadowed(c, () => { c.fillStyle = '#6a4f22'; c.beginPath(); c.roundRect(-18, -14, 36, 28, 5); c.fill(); });
    c.fillStyle = brassG(c, -18, -14, 18, 14); c.beginPath(); c.roundRect(-18, -14, 36, 28, 5); c.fill();
    c.strokeStyle = 'rgba(255,240,190,0.7)'; c.lineWidth = 0.8; c.beginPath(); c.roundRect(-16.8, -12.8, 33.6, 25.6, 4); c.stroke();
    c.strokeStyle = 'rgba(70,45,15,0.8)'; c.lineWidth = 0.7; c.beginPath(); c.roundRect(-18, -14, 36, 28, 5); c.stroke();
    c.fillStyle = brassG(c, -11, -11, 11, 11); c.beginPath(); c.arc(0, 0, 11.5, 0, 7); c.fill();
    c.fillStyle = '#f6edd3'; c.beginPath(); c.arc(0, 0, 9.6, 0, 7); c.fill();
    c.strokeStyle = '#3a2a14'; c.lineWidth = 0.5; c.beginPath(); c.arc(0, 0, 9.6, 0, 7); c.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.lineWidth = i % 3 ? 0.5 : 1; c.beginPath(); c.moveTo(Math.cos(a) * 7.4, Math.sin(a) * 7.4); c.lineTo(Math.cos(a) * 8.8, Math.sin(a) * 8.8); c.stroke(); }
    c.strokeStyle = '#1b1208'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-4.6, -3.2); c.stroke();
    c.lineWidth = 0.7; c.beginPath(); c.moveTo(0, 0); c.lineTo(5.6, -3.4); c.stroke();
    c.fillStyle = brassG(c, -1, -1, 1, 1); c.beginPath(); c.arc(0, 0, 1.2, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.ellipse(-3, -4, 5, 2, -0.6, 0, 7); c.fill();
    for (const [x, y] of [[-13, -9], [13, -9], [-13, 9], [13, 9]]) { c.fillStyle = brassG(c, x - 2, y - 2, x + 2, y + 2); c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
  }, 52));
}
