import { Pt, ROUTE, RES_START, angDiff } from './map';

export type ResMode = 'patrol' | 'investigate' | 'suspicious';
export type InvKind = 'noise' | 'door' | 'seen' | 'radio' | 'search';

export interface Inv { x: number; y: number; kind: InvKind; ref?: string }

export interface ResState {
  x: number; y: number; heading: number;
  mode: ResMode;
  routeIdx: number;
  path: Pt[] | null; pi: number;
  arrived: boolean; invArrived: boolean;
  wait: number; clock: number; lookBase: number;
  inv: Inv | null;
  stare: Pt | null;
  moving: boolean;
  walk: number;
  label: string;
  alerted: number;
}

export interface ResEnv { findPath(a: Pt, b: Pt, exact: boolean): Pt[] }

export const SPEED_PATROL = 58;
export const SPEED_INV = 92;

export function newResident(): ResState {
  return {
    x: RES_START.x, y: RES_START.y, heading: 0, mode: 'patrol', routeIdx: 0, path: null, pi: 0,
    arrived: true, invArrived: false, wait: ROUTE[0].wait * 0.6, clock: 0, lookBase: 0, inv: null, stare: null,
    moving: false, walk: 0, label: ROUTE[0].label, alerted: 0,
  };
}

function turn(s: ResState, target: number, rate: number, dt: number) {
  const d = angDiff(target, s.heading);
  const step = Math.min(Math.abs(d), rate * dt);
  s.heading += Math.sign(d) * step;
}

function follow(s: ResState, dt: number, speed: number): boolean {
  if (!s.path) return true;
  let rem = speed * dt;
  while (rem > 0 && s.pi < s.path.length) {
    const p = s.path[s.pi];
    const dx = p.x - s.x, dy = p.y - s.y;
    const d = Math.hypot(dx, dy);
    s.moving = true;
    if (d > 0.5) turn(s, Math.atan2(dy, dx), 10, dt);
    if (d <= rem) { s.x = p.x; s.y = p.y; rem -= d; s.walk += d; s.pi++; }
    else { s.x += (dx / d) * rem; s.y += (dy / d) * rem; s.walk += rem; rem = 0; }
  }
  return s.pi >= s.path.length;
}

export function startInvestigate(s: ResState, x: number, y: number, kind: InvKind, ref?: string) {
  s.mode = 'investigate';
  s.inv = { x, y, kind, ref };
  s.path = null; s.pi = 0; s.invArrived = false;
  s.alerted = Math.min(3, s.alerted + 1);
}

/** Resident hears a noise. Returns true when it changed his behaviour. */
export function hear(s: ResState, x: number, y: number, kind: InvKind = 'noise', ref?: string): boolean {
  if (s.mode === 'suspicious') return false;
  if (s.mode === 'investigate' && s.inv && !s.invArrived && Math.hypot(s.inv.x - x, s.inv.y - y) < 70) return false;
  if (s.mode === 'investigate' && s.inv?.kind === 'search') return false;
  startInvestigate(s, x, y, kind, ref);
  return true;
}

export function stepResident(s: ResState, dt: number, env: ResEnv) {
  s.moving = false;
  if (s.mode === 'suspicious') {
    s.label = 'Suspicious';
    if (s.stare) turn(s, Math.atan2(s.stare.y - s.y, s.stare.x - s.x), 7, dt);
    return;
  }
  if (s.mode === 'patrol') {
    const wp = ROUTE[s.routeIdx];
    if (s.arrived) {
      s.wait -= dt; s.clock += dt; s.label = wp.label;
      turn(s, wp.face + Math.sin(s.clock * 0.7) * wp.sweep, 3, dt);
      if (s.wait <= 0) { s.arrived = false; s.routeIdx = (s.routeIdx + 1) % ROUTE.length; s.path = null; }
    } else {
      s.label = 'On his rounds';
      if (!s.path) {
        s.path = env.findPath({ x: s.x, y: s.y }, wp, true); s.pi = 0;
        if (!s.path.length) { s.arrived = true; s.wait = 1; s.path = null; return; }
      }
      if (follow(s, dt, SPEED_PATROL)) { s.arrived = true; s.wait = wp.wait; s.path = null; s.clock = 0; }
    }
    return;
  }
  // investigate
  const inv = s.inv;
  if (!inv) { s.mode = 'patrol'; s.arrived = false; s.path = null; return; }
  if (!s.invArrived) {
    s.label = inv.kind === 'search' ? 'Checking hiding spot' : inv.kind === 'seen' ? 'Searching' : 'Investigating';
    if (!s.path) {
      s.path = env.findPath({ x: s.x, y: s.y }, inv, false); s.pi = 0;
      if (!s.path.length) { s.invArrived = true; s.wait = 2.4; s.lookBase = s.heading; s.clock = 0; s.path = null; return; }
    }
    if (follow(s, dt, SPEED_INV)) {
      s.invArrived = true; s.path = null; s.lookBase = s.heading; s.clock = 0;
      s.wait = inv.kind === 'search' ? 2 : 3.4;
    }
  } else {
    s.label = inv.kind === 'search' ? 'Checking hiding spot' : 'Looking around';
    s.wait -= dt; s.clock += dt;
    turn(s, s.lookBase + Math.sin(s.clock * 2.2) * 1.0, 4, dt);
    if (s.wait <= 0) { s.mode = 'patrol'; s.inv = null; s.arrived = false; s.invArrived = false; s.path = null; }
  }
}

export interface Forecast { x: number; y: number; t: number; h: number; m: boolean }
export function predict(s: ResState, seconds: number, env: ResEnv): Forecast[] {
  const c: ResState = { ...s, inv: s.inv ? { ...s.inv } : null, stare: s.stare };
  const out: Forecast[] = [];
  const dt = 0.1;
  const n = Math.round(seconds / dt);
  for (let i = 0; i <= n; i++) {
    out.push({ x: c.x, y: c.y, t: i * dt, h: c.heading, m: c.moving });
    stepResident(c, dt, env);
  }
  return out;
}
