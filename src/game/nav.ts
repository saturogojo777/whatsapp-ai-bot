import { FURN, OUT_SOLIDS, Pt, Rect, WALLS, YARD, inRect, rayRect } from './map';

export const G = 10;
export const CLEAR = 15; // body clearance around solids

export class Nav {
  cols = Math.ceil(1440 / G);
  rows = Math.ceil(1120 / G);
  blocked = new Uint8Array(this.cols * this.rows);

  rebuild(extra: Rect[]) {
    const solids: Rect[] = [...WALLS, ...OUT_SOLIDS, ...extra];
    for (const f of FURN) if (f.solid !== false) solids.push(f);
    const ex = solids.map((r) => ({ x0: r.x - CLEAR, y0: r.y - CLEAR, x1: r.x + r.w + CLEAR, y1: r.y + r.h + CLEAR }));
    for (let cy = 0; cy < this.rows; cy++) {
      for (let cx = 0; cx < this.cols; cx++) {
        const px = cx * G + G / 2, py = cy * G + G / 2;
        let b = !inRect(px, py, YARD);
        if (!b) {
          for (const e of ex) {
            if (px > e.x0 && px < e.x1 && py > e.y0 && py < e.y1) { b = true; break; }
          }
        }
        this.blocked[cy * this.cols + cx] = b ? 1 : 0;
      }
    }
  }

  isBlockedPt(x: number, y: number): boolean {
    const cx = Math.floor(x / G), cy = Math.floor(y / G);
    if (cx < 0 || cy < 0 || cx >= this.cols || cy >= this.rows) return true;
    return this.blocked[cy * this.cols + cx] === 1;
  }

  nearestFree(x: number, y: number, maxCells = 24): Pt | null {
    const cx0 = Math.floor(x / G), cy0 = Math.floor(y / G);
    if (!this.isBlockedPt(x, y)) return { x: cx0 * G + G / 2, y: cy0 * G + G / 2 };
    let best: Pt | null = null, bd = Infinity;
    for (let r = 1; r <= maxCells; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const cx = cx0 + dx, cy = cy0 + dy;
          if (cx < 0 || cy < 0 || cx >= this.cols || cy >= this.rows) continue;
          if (this.blocked[cy * this.cols + cx]) continue;
          const px = cx * G + G / 2, py = cy * G + G / 2;
          const d = Math.hypot(px - x, py - y);
          if (d < bd) { bd = d; best = { x: px, y: py }; }
        }
      }
      if (best && bd <= r * G) break;
    }
    return best;
  }

  lineFree(a: Pt, b: Pt): boolean {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(d / 4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      if (this.isBlockedPt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
    }
    return true;
  }

  /** Returns waypoints from a to b (excluding nothing: first point is the snapped start when a is blocked). */
  findPath(a: Pt, b: Pt, exact = false): Pt[] {
    const sa = this.nearestFree(a.x, a.y), sb = this.nearestFree(b.x, b.y);
    if (!sa || !sb) return [];
    const cols = this.cols;
    const s = Math.floor(sa.y / G) * cols + Math.floor(sa.x / G);
    const e = Math.floor(sb.y / G) * cols + Math.floor(sb.x / G);
    const total = this.cols * this.rows;
    const gS = new Float32Array(total).fill(Infinity);
    const from = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const heap: number[] = [];
    const fS = new Float32Array(total);
    const push = (n: number) => {
      heap.push(n);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (fS[heap[p]] <= fS[heap[i]]) break;
        const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop()!;
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        for (;;) {
          const l = i * 2 + 1, r = l + 1;
          let m = i;
          if (l < heap.length && fS[heap[l]] < fS[heap[m]]) m = l;
          if (r < heap.length && fS[heap[r]] < fS[heap[m]]) m = r;
          if (m === i) break;
          const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m;
        }
      }
      return top;
    };
    const ex = e % cols, ey = (e / cols) | 0;
    const hf = (n: number) => {
      const dx = Math.abs((n % cols) - ex), dy = Math.abs(((n / cols) | 0) - ey);
      return (dx + dy) + (1.4142 - 2) * Math.min(dx, dy);
    };
    gS[s] = 0; fS[s] = hf(s); push(s);
    let found = false;
    while (heap.length) {
      const n = pop();
      if (closed[n]) continue;
      closed[n] = 1;
      if (n === e) { found = true; break; }
      const nx = n % cols, ny = (n / cols) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const mx = nx + dx, my = ny + dy;
          if (mx < 0 || my < 0 || mx >= cols || my >= this.rows) continue;
          const m = my * cols + mx;
          if (this.blocked[m] || closed[m]) continue;
          if (dx && dy && (this.blocked[ny * cols + mx] || this.blocked[my * cols + nx])) continue;
          const ng = gS[n] + (dx && dy ? 1.4142 : 1);
          if (ng < gS[m]) { gS[m] = ng; from[m] = n; fS[m] = ng + hf(m); push(m); }
        }
      }
    }
    if (!found) return [];
    const cells: Pt[] = [];
    for (let n = e; n !== -1; n = from[n]) cells.push({ x: (n % cols) * G + G / 2, y: ((n / cols) | 0) * G + G / 2 });
    cells.reverse();
    // string-pull
    const out: Pt[] = [];
    let i = 0;
    while (i < cells.length - 1) {
      let j = cells.length - 1;
      while (j > i + 1 && !this.lineFree(cells[i], cells[j])) j--;
      out.push(cells[j]);
      i = j;
    }
    const res: Pt[] = [];
    if (Math.hypot(a.x - sa.x, a.y - sa.y) > 3) res.push({ x: sa.x, y: sa.y });
    for (const p of out) res.push(p);
    if (exact && Math.hypot(b.x - sb.x, b.y - sb.y) > 3) res.push({ x: b.x, y: b.y });
    return res;
  }
}

/** Number of blockers crossed by segment a→b. */
export function crossings(ax: number, ay: number, bx: number, by: number, blockers: Rect[]): number {
  const d = Math.hypot(bx - ax, by - ay);
  if (d < 1e-6) return 0;
  const dx = (bx - ax) / d, dy = (by - ay) / d;
  let n = 0;
  for (const r of blockers) if (rayRect(ax, ay, dx, dy, r) < d) n++;
  return n;
}
export function castRay(ox: number, oy: number, ang: number, maxD: number, blockers: Rect[]): number {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  let best = maxD;
  for (const r of blockers) {
    const t = rayRect(ox, oy, dx, dy, r);
    if (t < best) best = t;
  }
  return best;
}
