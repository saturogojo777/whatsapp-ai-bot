import Phaser from 'phaser';
import {
  CLOSE_SENSE, DOORS, DoorDef, EXIT_ZONE, HIDES, LIGHTS, LOOT, LootDef, Pt, RADIO, Rect, ROOMS, START, TV, VISION_FOV,
  VISION_RANGE, WALLS, WORLD_H, WORLD_W, angDiff, dist, doorGeom, inRect, roomAt, roomName,
} from './map';
import { Nav, castRay, crossings } from './nav';
import { ResEnv, ResState, hear, newResident, predict, startInvestigate, stepResident } from './resident';
import { Badge, MoveMode, Phase, commands, store } from './store';
import { sfx } from './audio';
import { S, bakeGlow, bakeLightmap, bakeWorld } from '../art/world';
import { buildCharacters, buildProps, ICON_KEYS } from '../art/sprites';

type ActKind = 'open' | 'close' | 'pick' | 'take' | 'hide' | 'unhide' | 'tv' | 'radio' | 'exit';
interface AInfo { kind: ActKind; label: string; icon: string; dur: number }
interface Act { kind: ActKind; ref: string; t: number; dur: number; label: string; pulse: number; target: Pt }
interface Inter {
  id: string; kind: 'door' | 'loot' | 'hide' | 'tv' | 'radio' | 'exit'; ref: string;
  x: number; y: number; ax: number; ay: number; reach: number; tapR: number; showR: number;
  badge: Phaser.GameObjects.Image; icon: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text; vis: number; lastIcon: string; lastLabel: string;
}
interface DoorRT {
  def: DoorDef; g: ReturnType<typeof doorGeom>; open: boolean; locked: boolean; angle: number;
  playerOpened: boolean; noticed: boolean; resOpened: boolean; leaf: Phaser.GameObjects.Image;
}
interface LootRT { def: LootDef; taken: boolean; img: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image }
interface Ripple { x: number; y: number; r: number; t: number; masked: boolean }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const TINT = (l: number) => {
  const r = Math.round(255 * (0.42 + 0.58 * l)), g = Math.round(255 * (0.47 + 0.53 * l)), b = Math.round(255 * (0.64 + 0.36 * l));
  return (r << 16) | (g << 8) | b;
};
const BRASS = 0xd4ad63;

export class MissionScene extends Phaser.Scene {
  private nav = new Nav();
  private phase: Phase = 'loading';
  private blockers: Rect[] = [];
  private pathCache = new Map<string, Pt[]>();
  private env: ResEnv = {
    findPath: (a, b, exact) => {
      const k = `${Math.round(a.x / 10)},${Math.round(a.y / 10)}>${Math.round(b.x)},${Math.round(b.y)}|${exact}`;
      let p = this.pathCache.get(k);
      if (!p) { p = this.nav.findPath(a, b, exact); this.pathCache.set(k, p); if (this.pathCache.size > 400) this.pathCache.clear(); }
      return p;
    },
  };

  // entities
  private th = {
    x: START.x, y: START.y, heading: -Math.PI / 2, path: [] as Pt[], dest: null as Pt | null, pending: null as string | null,
    mode: 'sneak' as MoveMode, action: null as Act | null, hidden: false, hideId: null as string | null, walk: 0, stepAcc: 0,
    heavyN: 0, queued: null as (() => void) | null, moving: false,
  };
  private res: ResState = newResident();
  private doors: DoorRT[] = [];
  private doorMap = new Map<string, DoorRT>();
  private loot: LootRT[] = [];
  private inters: Inter[] = [];
  private ripples: Ripple[] = [];
  private radio = { on: false, t: 0, pulse: 0 };
  private tvBoost = 0;

  // mission state
  private clock = 0;
  private cash = 0;
  private hasTarget = false;
  private detection = 0;
  private lastSeen: Pt = { x: 0, y: 0 };
  private witness: string | null = null;
  private noiseLevel = 0;
  private lastEvent: { kind: string; t: number } | null = null;
  private stats = { maxDet: 0, heard: 0, investigations: 0 };
  private timeScale = 1;
  private caseHeld = false;
  private caseActive = false;
  private toastId = 0;
  private hintTimer = 0;
  private hintsShown = new Set<string>();
  private markTimer = 0;
  private hudT = 0;
  private tnow = 0;
  private resWasWait = false;

  // display objects
  private thSprite!: Phaser.GameObjects.Image;
  private thShadow!: Phaser.GameObjects.Image;
  private resSprite!: Phaser.GameObjects.Image;
  private resShadow!: Phaser.GameObjects.Image;
  private coneG!: Phaser.GameObjects.Graphics;
  private fcG!: Phaser.GameObjects.Graphics;
  private uiG!: Phaser.GameObjects.Graphics;
  private tvGlow!: Phaser.GameObjects.Image;
  private mists: { img: Phaser.GameObjects.Image; sx: number; sy: number; ph: number }[] = [];
  private motes: { img: Phaser.GameObjects.Image; x: number; y: number; ph: number; sp: number }[] = [];
  private resMark!: Phaser.GameObjects.Text;
  private actText!: Phaser.GameObjects.Text;
  private exitText!: Phaser.GameObjects.Text;
  private fcTexts: Phaser.GameObjects.Text[] = [];
  private fcGhost!: Phaser.GameObjects.Image;
  private radioGlow!: Phaser.GameObjects.Image;
  private camCX = 720;
  private camCY = 520;
  private camZ = 0.8;

  constructor() { super('mission'); }

  // ================================================================ setup
  create() {
    this.cameras.main.setBackgroundColor('#07090d');
    this.game.canvas.style.touchAction = 'none';
    if (!this.textures.exists('world')) {
      const t0 = performance.now();
      const w = bakeWorld();
      const t1 = performance.now();
      this.textures.addCanvas('world', w);
      const t2 = performance.now();
      this.textures.addCanvas('lightmap', bakeLightmap());
      this.textures.addCanvas('glowmap', bakeGlow());
      buildCharacters(this);
      buildProps(this);
      console.info(`[hush] bake world ${Math.round(t1 - t0)}ms, upload ${Math.round(t2 - t1)}ms, rest ${Math.round(performance.now() - t2)}ms`);
    }
    this.add.image(0, 0, 'world').setOrigin(0).setScale(1 / S).setDepth(0);
    this.add.image(0, 0, 'lightmap').setOrigin(0).setScale(2).setDepth(10).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.add.image(0, 0, 'glowmap').setOrigin(0).setScale(2).setDepth(11).setBlendMode(Phaser.BlendModes.ADD);

    // doors
    for (const def of DOORS) {
      const g = doorGeom(def);
      const leaf = this.add.image(g.hx, g.hy, 'door_leaf').setOrigin(2 / 72, 0.5).setScale(0.25 * 1).setDepth(2);
      leaf.setScale(1 / 4 * 1);
      const d: DoorRT = { def, g, open: false, locked: def.locked, angle: g.closed, playerOpened: false, noticed: false, resOpened: false, leaf };
      leaf.setRotation(d.angle);
      this.doors.push(d); this.doorMap.set(def.id, d);
    }
    // loot
    for (const def of LOOT) {
      const glow = this.add.image(def.x, def.y, 'glow').setDepth(11.6).setBlendMode(Phaser.BlendModes.ADD).setTint(def.target ? 0xffd27a : 0xc9a15a).setScale(def.target ? 0.5 : 0.26).setAlpha(0.4);
      const img = this.add.image(def.x, def.y, 'loot_' + def.kind).setScale(1 / 3).setDepth(3.5);
      if (def.kind === 'wallet') img.setRotation(0.2);
      this.loot.push({ def, taken: false, img, glow });
    }
    // shadows + characters
    this.thShadow = this.add.image(0, 0, 'shadow').setDepth(14).setScale(0.5).setAlpha(0.7);
    this.resShadow = this.add.image(0, 0, 'shadow').setDepth(14).setScale(0.58).setAlpha(0.7);
    this.thSprite = this.add.image(0, 0, 'chars', 'thief_idle').setScale(1 / 3).setDepth(15);
    this.resSprite = this.add.image(0, 0, 'chars', 'res_idle').setScale(1 / 3).setDepth(15);
    this.fcGhost = this.add.image(0, 0, 'chars', 'res_idle').setScale(1 / 3).setDepth(13.6).setTint(BRASS).setAlpha(0.45).setVisible(false);
    this.coneG = this.add.graphics().setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
    this.fcG = this.add.graphics().setDepth(13.5);
    this.uiG = this.add.graphics().setDepth(21);
    this.tvGlow = this.add.image(TV.x - 20, TV.y, 'glow').setDepth(11.2).setBlendMode(Phaser.BlendModes.ADD).setTint(0x7aaaff).setScale(2.5).setAlpha(0.25);
    this.radioGlow = this.add.image(RADIO.x, RADIO.y, 'glow').setDepth(11.2).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffc060).setScale(0.8).setAlpha(0);

    const font = { fontFamily: 'Oswald, "Arial Narrow", sans-serif', fontStyle: '600' };
    const mkText = (size: number, color: string, depth: number) => {
      const t = this.add.text(0, 0, '', { ...font, fontSize: size + 'px', color, stroke: '#07090c', strokeThickness: Math.max(3, size / 5) }).setOrigin(0.5).setDepth(depth);
      t.setScale(0.5);
      return t;
    };
    this.resMark = mkText(44, '#f3e4bd', 22).setVisible(false);
    this.actText = mkText(26, '#f3e4bd', 22).setVisible(false);
    this.exitText = mkText(26, '#d4ad63', 22).setText('GETAWAY VAN · EXIT').setPosition(620, 922);
    for (let i = 0; i < 3; i++) this.fcTexts.push(mkText(26, '#f3e4bd', 14).setVisible(false));

    // interaction indicators
    const mkInter = (id: string, kind: Inter['kind'], ref: string, x: number, y: number, ay: number, reach: number, tapR: number, showR: number) => {
      const badge = this.add.image(x, ay, 'badge').setScale(0.27).setDepth(22).setVisible(false);
      const icon = this.add.image(x, ay, 'ico_door').setScale(0.145).setDepth(23).setVisible(false);
      const label = mkText(24, '#f3e4bd', 24).setVisible(false);
      this.inters.push({ id, kind, ref, x, y, ax: x, ay, reach, tapR, showR, badge, icon, label, vis: 0, lastIcon: '', lastLabel: '' });
    };
    for (const d of this.doors) mkInter('door:' + d.def.id, 'door', d.def.id, d.def.x, d.def.y, d.def.y, 60, 42, 130);
    for (const l of LOOT) mkInter('loot:' + l.id, 'loot', l.id, l.x, l.y, l.y - 24, 78, 32, 140);
    for (const h of HIDES) mkInter('hide:' + h.id, 'hide', h.id, h.x, h.y, h.y - (h.id === 'wardrobe' ? 0 : 0), 72, 40, 140);
    mkInter('tv', 'tv', 'tv', TV.x, TV.y, TV.y, 100, 52, 190);
    mkInter('radio', 'radio', 'radio', RADIO.x + 10, RADIO.y, RADIO.y - 26, 74, 30, 140);
    mkInter('exit', 'exit', 'exit', 620, 948, 948, 40, 46, 120);
    void ICON_KEYS;

    // atmosphere
    for (let i = 0; i < 6; i++) {
      const img = this.add.image(0, 0, 'glow').setDepth(11.5).setBlendMode(Phaser.BlendModes.ADD).setTint(0x8aa0c8).setAlpha(0.05).setScale(2.2 + Math.random() * 1.6);
      this.mists.push({ img, sx: 100 + Math.random() * 1240, sy: i < 3 ? 80 + Math.random() * 100 : 830 + Math.random() * 110, ph: Math.random() * 6 });
    }
    for (let i = 0; i < 26; i++) {
      const rm = ROOMS[i % ROOMS.length].rect;
      const img = this.add.image(0, 0, 'spark').setDepth(11.4).setBlendMode(Phaser.BlendModes.ADD).setScale(0.07 + Math.random() * 0.08).setAlpha(0.25);
      this.motes.push({ img, x: rm.x + 20 + Math.random() * (rm.w - 40), y: rm.y + 20 + Math.random() * (rm.h - 40), ph: Math.random() * 6, sp: 3 + Math.random() * 5 });
    }

    // input
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPointer(p));
    const kb = this.input.keyboard;
    if (kb) {
      kb.on('keydown-SPACE', () => this.stopMoving());
      kb.on('keydown-ESC', () => { if (this.phase === 'playing') commands.pause(); else if (this.phase === 'paused') commands.resume(); });
      kb.on('keydown-SHIFT', () => commands.setMode(this.th.mode === 'sneak' ? 'dash' : 'sneak'));
      kb.on('keydown-ONE', () => commands.setMode('sneak'));
      kb.on('keydown-TWO', () => commands.setMode('dash'));
      kb.on('keydown-C', () => commands.setCase(true));
      kb.on('keyup-C', () => commands.setCase(false));
    }
    this.scale.on('resize', (gs: Phaser.Structs.Size) => this.cameras.main.setSize(gs.width, gs.height));

    commands.start = () => { sfx.init(); this.beginMission(); };
    commands.restart = () => { sfx.init(); this.beginMission(); };
    commands.pause = () => { if (this.phase === 'playing') { this.phase = 'paused'; this.caseHeld = false; store.set({ phase: 'paused', caseActive: false }); } };
    commands.resume = () => { if (this.phase === 'paused') { this.phase = 'playing'; store.set({ phase: 'playing' }); } };
    commands.quit = () => { this.resetMission(); this.phase = 'title'; store.set({ phase: 'title', caseActive: false }); };
    commands.setMode = (m) => { this.th.mode = m; store.set({ mode: m }); };
    commands.setCase = (on) => {
      if (on && this.phase === 'playing' && !this.canCase()) this.toast('CASE needs you hidden and standing still — duck into a closet or wardrobe first.', 'warn');
      this.caseHeld = on;
    };
    commands.toggleSound = () => { sfx.setEnabled(!sfx.enabled); store.set({ soundOn: sfx.enabled }); };

    if (location.search.includes('debug')) (window as unknown as { __hush?: unknown }).__hush = this;
    this.resetMission();
    this.phase = 'title';
    store.set({ phase: 'title' });
    this.updateCamera(1, true);
  }

  // ================================================================ mission lifecycle
  private refreshNav() {
    const extra: Rect[] = [];
    for (const d of this.doors) if (d.locked) extra.push(d.g.rect);
    this.nav.rebuild(extra);
    this.pathCache.clear();
  }
  private refreshBlockers() {
    this.blockers = [...WALLS];
    for (const d of this.doors) if (!d.open) this.blockers.push(d.g.rect);
  }

  private resetMission() {
    for (const d of this.doors) {
      d.open = false; d.locked = d.def.locked; d.angle = d.g.closed; d.playerOpened = false; d.noticed = false; d.resOpened = false;
      d.leaf.setRotation(d.angle);
    }
    for (const l of this.loot) { l.taken = false; l.img.setVisible(true); l.glow.setVisible(true); }
    const t = this.th;
    t.x = START.x; t.y = START.y; t.heading = -Math.PI / 2; t.path = []; t.dest = null; t.pending = null; t.action = null; t.hidden = false;
    t.hideId = null; t.heavyN = 0; t.queued = null; t.walk = 0; t.stepAcc = 0; t.mode = 'sneak'; t.moving = false;
    this.res = newResident();
    this.ripples = []; this.radio = { on: false, t: 0, pulse: 0 }; this.tvBoost = 0;
    this.clock = 0; this.cash = 0; this.hasTarget = false; this.detection = 0; this.witness = null; this.noiseLevel = 0;
    this.lastEvent = null; this.stats = { maxDet: 0, heard: 0, investigations: 0 }; this.timeScale = 1; this.caseHeld = false; this.caseActive = false;
    this.hintsShown.clear(); this.hintTimer = 0;
    this.refreshNav(); this.refreshBlockers();
    this.pushHud(true);
    store.set({ cash: 0, hasTarget: false, lootCount: 0, mode: 'sneak', caught: null, result: null, toast: null, hint: null, caseActive: false, heavy: false, detection: 0 });
  }

  private beginMission() {
    const wasTitle = this.phase === 'title';
    this.resetMission();
    this.phase = 'playing';
    if (!wasTitle) this.updateCamera(1, true);
    store.set({ phase: 'playing', soundOn: sfx.enabled });
    this.setHint('Tap a destination to plot a path. Tap the thief or the marker again to stop.', 7, 'start');
  }

  // ================================================================ helpers
  private toast(text: string, tone: 'info' | 'warn' | 'good' = 'info') {
    store.set({ toast: { id: ++this.toastId, text, tone } });
  }
  private setHint(text: string, secs: number, key?: string) {
    if (key) { if (this.hintsShown.has(key)) return; this.hintsShown.add(key); }
    this.hintTimer = secs; store.set({ hint: text });
  }
  private float(text: string, x: number, y: number, color = '#f3e4bd') {
    const t = this.add.text(x, y, text, { fontFamily: 'Oswald, sans-serif', fontStyle: '600', fontSize: '28px', color, stroke: '#07090c', strokeThickness: 6 }).setOrigin(0.5).setScale(0.5).setDepth(26);
    this.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 1500, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }
  private lightAt(x: number, y: number): number {
    const rm = roomAt(x, y);
    let l = rm ? (rm.id === 'hall' ? 0.14 : 0.2) : 0.42;
    for (const li of LIGHTS) {
      if ((roomAt(li.x, li.y)?.id ?? 'out') !== (rm?.id ?? 'out')) continue;
      const d = Math.hypot(li.x - x, li.y - y);
      if (d < li.r) l += li.i * Math.pow(1 - d / li.r, 2) * (li.tv ? 0.7 : 1);
    }
    return clamp(l, 0, 1);
  }
  private canCase() { return this.th.hidden && !this.th.action && this.phase === 'playing'; }

  private avail(it: Inter): AInfo | null {
    const th = this.th;
    switch (it.kind) {
      case 'door': {
        const d = this.doorMap.get(it.ref)!;
        if (d.locked) return { kind: 'pick', label: 'Pick lock', icon: 'lock', dur: 3.6 };
        if (d.open) return { kind: 'close', label: 'Close quietly', icon: 'hush', dur: 1.7 };
        return { kind: 'open', label: 'Open', icon: 'door', dur: 0.45 };
      }
      case 'loot': {
        const l = this.loot.find((q) => q.def.id === it.ref)!;
        if (l.taken) return null;
        return { kind: 'take', label: l.def.target ? 'Take the clock' : 'Take', icon: 'gem', dur: l.def.target ? 1.3 : l.def.heavy ? 1 : 0.7 };
      }
      case 'hide':
        if (th.hidden) return th.hideId === it.ref ? { kind: 'unhide', label: 'Leave', icon: 'exit', dur: 0.4 } : null;
        return { kind: 'hide', label: 'Hide', icon: 'eye', dur: 0.55 };
      case 'tv': return th.hidden || this.tvBoost > 0 ? null : { kind: 'tv', label: 'Boost TV volume', icon: 'vol', dur: 0.6 };
      case 'radio': return th.hidden ? null : { kind: 'radio', label: this.radio.on ? 'Switch off' : 'Switch on radio', icon: 'radio', dur: 0.7 };
      case 'exit': return this.hasTarget && !th.hidden ? { kind: 'exit', label: 'Escape', icon: 'exit', dur: 0 } : null;
    }
  }

  private usePoint(it: Inter): Pt {
    const th = this.th;
    switch (it.kind) {
      case 'door': { const d = this.doorMap.get(it.ref)!; return { x: d.def.x, y: d.def.y + (th.y < d.def.y ? -34 : 34) }; }
      case 'loot': return LOOT.find((l) => l.id === it.ref)!.use;
      case 'hide': return HIDES.find((h) => h.id === it.ref)!.use;
      case 'tv': return TV.use;
      case 'radio': return RADIO.use;
      default: return { x: 620, y: 952 };
    }
  }

  // ================================================================ input
  private toWorld(p: Phaser.Input.Pointer): Pt {
    const cam = this.cameras.main;
    const canvas = this.game.canvas;
    const rect = canvas.getBoundingClientRect();
    const ev = p.event as PointerEvent | MouseEvent | TouchEvent;
    let cx = p.x, cy = p.y, fromEvent = false;
    if ('clientX' in ev) { cx = ev.clientX; cy = ev.clientY; fromEvent = true; }
    else if ('changedTouches' in ev && ev.changedTouches.length) { cx = ev.changedTouches[0].clientX; cy = ev.changedTouches[0].clientY; fromEvent = true; }
    const sx = fromEvent ? ((cx - rect.left) * canvas.width) / rect.width : cx;
    const sy = fromEvent ? ((cy - rect.top) * canvas.height) / rect.height : cy;
    const z = cam.zoom;
    return { x: cam.scrollX + cam.width / 2 + (sx - cam.width / 2) / z, y: cam.scrollY + cam.height / 2 + (sy - cam.height / 2) / z };
  }

  private onPointer(p: Phaser.Input.Pointer) {
    sfx.init();
    if (this.phase !== 'playing') return;
    const w = this.toWorld(p);
    const th = this.th;
    let best: Inter | null = null, bd = Infinity;
    for (const it of this.inters) {
      if (!this.avail(it)) continue;
      const d = Math.hypot(it.x - w.x, it.y - w.y);
      if (d < it.tapR && d < bd) { best = it; bd = d; }
    }
    if (best) { this.goInteract(best); return; }
    if (!this.hasTarget && inRect(w.x, w.y, EXIT_ZONE, 30)) { this.toast('Secure the target first — then slip out through the gate.', 'warn'); return; }
    const busy = th.path.length > 0 || th.action;
    if (busy && (Math.hypot(th.x - w.x, th.y - w.y) < 36 || (th.dest && Math.hypot(th.dest.x - w.x, th.dest.y - w.y) < 32))) { this.stopMoving(); return; }
    this.moveTo(w.x, w.y);
  }

  private stopMoving() {
    const th = this.th;
    if (this.phase !== 'playing') return;
    th.path = []; th.dest = null; th.pending = null; th.queued = null;
    if (th.action && th.action.kind !== 'unhide') th.action = null;
  }

  private moveTo(x: number, y: number) {
    const th = this.th;
    if (th.hidden) { if (!th.action) this.startAction({ kind: 'unhide', label: 'Leaving', icon: 'exit', dur: 0.4 }, th.hideId ?? ''); th.queued = () => this.moveTo(x, y); return; }
    if (th.action) th.action = null;
    th.pending = null;
    const path = this.nav.findPath(th, { x, y });
    const goal = path[path.length - 1];
    if (!path.length || !goal || Math.hypot(goal.x - x, goal.y - y) > 110) { this.float('✕', x, y, '#c4493d'); return; }
    th.path = path; th.dest = { x: goal.x, y: goal.y };
  }

  private goInteract(it: Inter) {
    const th = this.th;
    const info = this.avail(it);
    if (!info) return;
    if (th.hidden && !(it.kind === 'hide' && th.hideId === it.ref)) {
      if (!th.action) this.startAction({ kind: 'unhide', label: 'Leaving', icon: 'exit', dur: 0.4 }, th.hideId ?? '');
      th.queued = () => this.goInteract(it);
      return;
    }
    th.action = null; th.pending = it.id;
    if (Math.hypot(th.x - it.x, th.y - it.y) <= it.reach * 0.8 && it.kind !== 'exit') { th.path = []; th.dest = null; this.startAction(info, it.ref, it); return; }
    const path = this.nav.findPath(th, this.usePoint(it));
    if (!path.length) {
      if (Math.hypot(th.x - it.x, th.y - it.y) <= it.reach) { this.startAction(info, it.ref, it); return; }
      th.pending = null; this.toast("Can't reach that from here.", 'warn'); return;
    }
    th.path = path; th.dest = { ...path[path.length - 1] };
  }

  private onArrive() {
    const th = this.th;
    th.dest = null;
    if (!th.pending) return;
    const it = this.inters.find((q) => q.id === th.pending);
    th.pending = null;
    if (!it) return;
    const info = this.avail(it);
    if (!info || it.kind === 'exit') return;
    if (Math.hypot(th.x - it.x, th.y - it.y) <= it.reach) this.startAction(info, it.ref, it);
    else this.toast("Can't reach that from here.", 'warn');
  }

  // ================================================================ actions
  private startAction(info: AInfo, ref: string, it?: Inter) {
    const th = this.th;
    const target = it ? { x: it.x, y: it.y } : { x: th.x, y: th.y };
    if (it && it.kind !== 'exit') th.heading = Math.atan2(it.y - th.y, it.x - th.x);
    th.action = { kind: info.kind, ref, t: 0, dur: Math.max(0.01, info.dur), label: info.label, pulse: 0, target };
  }

  private completeAction(a: Act) {
    const th = this.th;
    th.action = null;
    switch (a.kind) {
      case 'open': {
        const d = this.doorMap.get(a.ref)!;
        d.open = true; d.playerOpened = true; d.noticed = false; this.refreshBlockers();
        sfx.creak(d.def.noise > 100 ? 2 : 1);
        this.emitNoise(d.def.x, d.def.y, d.def.noise, 'door');
        this.setHint('Open doors attract attention. Tap an open door to close it quietly — it takes a moment.', 6, 'door');
        break;
      }
      case 'close': {
        const d = this.doorMap.get(a.ref)!;
        d.open = false; d.playerOpened = false; d.noticed = false; this.refreshBlockers(); sfx.click();
        break;
      }
      case 'pick': {
        const d = this.doorMap.get(a.ref)!;
        d.locked = false; this.refreshNav(); sfx.click(); sfx.pickup();
        this.toast('Lock picked — the study is open. Close the door behind you.', 'good');
        this.float('UNLOCKED', d.def.x, d.def.y - 20, '#d4ad63');
        break;
      }
      case 'take': {
        const l = this.loot.find((q) => q.def.id === a.ref)!;
        l.taken = true; l.img.setVisible(false); l.glow.setVisible(false);
        this.cash += l.def.value;
        if (l.def.heavy) { th.heavyN++; this.toast(`${l.def.name} is heavy — you'll make more noise carrying it.`, 'warn'); }
        sfx.pickup();
        this.float(`+$${l.def.value}`, l.def.x, l.def.y - 18, '#e6c98b');
        this.emitNoise(l.def.x, l.def.y, l.def.heavy ? 95 : 42, 'loot');
        if (l.def.target) { this.hasTarget = true; this.toast('Target secured. Get out through the garden gate.', 'good'); }
        this.updateObjective();
        break;
      }
      case 'hide': {
        const h = HIDES.find((q) => q.id === a.ref)!;
        th.hidden = true; th.hideId = h.id; th.x = h.x; th.y = h.y; th.path = []; th.dest = null;
        this.witness = this.detection > 0.12 || this.res.mode === 'suspicious' ? h.id : null;
        sfx.click();
        this.setHint('Hidden. Hold CASE to slow time and forecast the resident’s route.', 7, 'hide');
        break;
      }
      case 'unhide': {
        const h = HIDES.find((q) => q.id === th.hideId);
        th.hidden = false;
        if (h) { th.x = h.use.x; th.y = h.use.y; }
        th.hideId = null; this.caseHeld = false; sfx.click();
        break;
      }
      case 'tv':
        this.tvBoost = 24; sfx.click();
        this.toast('TV volume up — noise nearby is drowned out for a while.', 'good');
        break;
      case 'radio':
        this.radio.on = !this.radio.on; this.radio.t = 0; this.radio.pulse = 0;
        if (this.radio.on) { sfx.radio(); this.toast('Radio on — Mr. Harlan will want to switch it off.', 'info'); this.emitNoise(RADIO.x, RADIO.y, 380, 'radio', 'radio'); }
        else sfx.click();
        break;
      case 'exit': break;
    }
    const q = th.queued; th.queued = null;
    if (q) q();
  }

  private updateObjective() {
    const study = this.doorMap.get('study')!;
    const got = this.loot.filter((l) => l.taken).length;
    if (this.hasTarget) store.set({ hasTarget: true, objective: 'Escape through the garden gate', objectiveSub: 'Mr. Harlan is still home — stay quiet', cash: this.cash, lootCount: got });
    else store.set({ hasTarget: false, objective: 'Steal the Heirloom Brass Clock', objectiveSub: study.locked ? 'It’s in the study — and the door is locked' : 'It’s on the desk in the study', cash: this.cash, lootCount: got });
  }

  // ================================================================ noise
  private maskAt(x: number, y: number): number {
    const R = this.tvBoost > 0 ? 480 : 300;
    if (Math.hypot(x - TV.x, y - TV.y) < R && crossings(x, y, TV.x, TV.y, this.blockers) <= 1) return this.tvBoost > 0 ? 0.18 : 0.38;
    return 1;
  }
  private emitNoise(x: number, y: number, radius: number, kind: string, ref?: string) {
    const mask = this.maskAt(x, y);
    const eff = radius * mask;
    if (eff >= 60) this.ripples.push({ x, y, r: eff, t: 0, masked: mask < 1 });
    this.noiseLevel = Math.max(this.noiseLevel, clamp(eff / 300, 0, 1));
    if (this.phase !== 'playing') return;
    const res = this.res;
    let d = Math.hypot(res.x - x, res.y - y) + crossings(x, y, res.x, res.y, this.blockers) * 70;
    let hr = eff;
    if (Math.hypot(res.x - TV.x, res.y - TV.y) < (this.tvBoost > 0 ? 330 : 210)) hr *= 0.6;
    if (d <= hr) {
      if (hear(res, x, y, kind === 'radio' ? 'radio' : 'noise', ref)) {
        this.stats.heard++; this.lastEvent = { kind, t: this.clock };
        this.mark('?'); sfx.alert();
        if (kind === 'dash') this.setHint('Dashing is loud — he heard you. Break line of sight or hide.', 6, 'heard');
      }
    }
    d = 0;
  }
  private mark(s: string) { this.resMark.setText(s).setVisible(true); this.markTimer = 1.8; }

  // ================================================================ update
  update(_t: number, deltaMs: number) {
    const rdt = Math.min(deltaMs, 50) / 1000;
    this.tnow += rdt;
    if (this.phase === 'playing') {
      this.caseActive = this.caseHeld && this.canCase();
      const target = this.caseActive ? 0.25 : 1;
      this.timeScale += (target - this.timeScale) * Math.min(1, rdt * 7);
      const dt = rdt * this.timeScale;
      this.clock += dt;
      this.updateThief(dt);
      this.updateResident(dt);
      this.updateWorldTimers(dt);
      this.updateDetection(dt);
      if (this.hasTarget && !this.th.hidden && inRect(this.th.x, this.th.y, EXIT_ZONE)) this.finish();
      this.noiseLevel = Math.max(0, this.noiseLevel - rdt * 0.9);
      if (this.hintTimer > 0) { this.hintTimer -= rdt; if (this.hintTimer <= 0) store.set({ hint: null }); }
      this.contextHints();
    } else if (this.phase === 'title') {
      this.updateResident(rdt);
      this.updateWorldTimers(rdt);
    }
    this.render(rdt);
    this.hudT -= rdt;
    if (this.hudT <= 0) { this.hudT = 0.06; this.pushHud(false); }
  }

  private contextHints() {
    const th = this.th, res = this.res;
    const study = this.doorMap.get('study')!;
    if (study.locked && Math.hypot(th.x - study.def.x, th.y - study.def.y) < 130) this.setHint('The study door is locked. Tap it to pick the lock — it makes small noises, so watch the hallway.', 7, 'lock');
    if (Math.hypot(th.x - res.x, th.y - res.y) < 360 && !th.hidden && this.phase === 'playing') this.setHint('Mr. Harlan is close. Stay out of his cone of vision — sneak, hide, or break line of sight.', 6, 'near');
  }

  private updateThief(dt: number) {
    const th = this.th;
    th.moving = false;
    // — mobile direct stick (overrides tap path) —
    const stick = (window as unknown as { __hushStick?: { x: number; y: number; active: boolean } }).__hushStick;
    if (stick?.active && !th.hidden && !th.action) {
      if (th.path.length) { th.path = []; th.dest = null; th.pending = null; }
      const len = Math.hypot(stick.x, stick.y);
      if (len > 0.12) {
        const ang = Math.atan2(stick.y, stick.x);
        th.heading += clamp(angDiff(ang, th.heading), -12 * dt, 12 * dt);
        const speed = (th.mode === 'dash' ? 175 : 84) * (1 - 0.06 * th.heavyN) * Math.min(1, len * 1.2);
        let nx = th.x + Math.cos(ang) * speed * dt;
        let ny = th.y + Math.sin(ang) * speed * dt;
        // simple blocker check — don't walk into walls
        let blocked = false;
        for (const b of this.blockers) if (nx > b.x && nx < b.x + b.w && ny > b.y && ny < b.y + b.h) { blocked = true; break; }
        if (!blocked && nx > 52 && nx < 1388 && ny > 52 && ny < 1080) {
          const dx = nx - th.x, dy = ny - th.y;
          const d = Math.hypot(dx, dy);
          th.x = nx; th.y = ny;
          th.moving = d > 0.1;
          th.walk += d; th.stepAcc += d;
          const stepDist = th.mode === 'dash' ? 54 : 40;
          if (th.stepAcc >= stepDist) {
            th.stepAcc = 0;
            const mult = 1 + 0.4 * th.heavyN;
            sfx.step(th.mode === 'dash', th.heavyN > 0);
            this.emitNoise(th.x, th.y, (th.mode === 'dash' ? 215 : 36) * mult, th.mode === 'dash' ? 'dash' : 'step');
          }
        }
      }
      return;
    }
    if (th.action) {
      const a = th.action;
      a.t += dt;
      if (a.kind === 'pick') {
        a.pulse += dt;
        if (a.pulse >= 0.9) { a.pulse = 0; sfx.click(); const d = this.doorMap.get(a.ref)!; this.emitNoise(d.def.x, d.def.y, 100, 'lock'); }
      }
      if (a.t >= a.dur) this.completeAction(a);
      return;
    }
    if (!th.path.length) return;
    // auto-open closed doors on the way through
    for (const d of this.doors) {
      if (!d.open && !d.locked && Math.abs(th.x - d.def.x) < 44 && Math.abs(th.y - d.def.y) < 27) {
        const nx = th.path[0];
        if (Math.abs(nx.y - d.def.y) < Math.abs(th.y - d.def.y) + 30 || Math.sign(nx.y - d.def.y) !== Math.sign(th.y - d.def.y)) {
          this.startAction({ kind: 'open', label: 'Opening', icon: 'door', dur: 0.45 }, d.def.id);
          th.heading = Math.atan2(d.def.y - th.y, d.def.x - th.x);
          return;
        }
      }
    }
    const speed = (th.mode === 'dash' ? 175 : 84) * (1 - 0.06 * th.heavyN);
    let rem = speed * dt, moved = 0;
    while (rem > 0 && th.path.length) {
      const p = th.path[0];
      const dx = p.x - th.x, dy = p.y - th.y, d = Math.hypot(dx, dy);
      if (d > 0.5) th.heading += clamp(angDiff(Math.atan2(dy, dx), th.heading), -14 * dt, 14 * dt) * (dt > 0 ? 1 : 0);
      if (d <= rem) { th.x = p.x; th.y = p.y; rem -= d; moved += d; th.path.shift(); }
      else { th.x += (dx / d) * rem; th.y += (dy / d) * rem; moved += rem; rem = 0; }
    }
    th.moving = moved > 0;
    th.walk += moved; th.stepAcc += moved;
    const stepDist = th.mode === 'dash' ? 54 : 40;
    if (th.stepAcc >= stepDist) {
      th.stepAcc = 0;
      const mult = 1 + 0.4 * th.heavyN;
      sfx.step(th.mode === 'dash', th.heavyN > 0);
      this.emitNoise(th.x, th.y, (th.mode === 'dash' ? 215 : 36) * mult, th.mode === 'dash' ? 'dash' : 'step');
    }
    if (!th.path.length) this.onArrive();
  }

  private updateResident(dt: number) {
    const res = this.res;
    const prevMode = res.mode;
    stepResident(res, dt, this.env);
    void prevMode;
    // doors the resident walks through
    for (const d of this.doors) {
      const near = Math.abs(res.x - d.def.x) < 46 && Math.abs(res.y - d.def.y) < 28;
      if (near && !d.open && !d.locked && res.moving) {
        d.open = true; d.resOpened = true; this.refreshBlockers();
        const dd = Math.hypot(this.th.x - d.def.x, this.th.y - d.def.y);
        if (dd < 420) sfx.creak(0.6);
      }
      if (d.resOpened && d.open && (Math.abs(res.x - d.def.x) > 80 || Math.abs(res.y - d.def.y) > 80)) { d.open = false; d.resOpened = false; this.refreshBlockers(); }
    }
    if (this.phase !== 'playing') return;
    // notice doors left open by the thief
    if (res.mode === 'patrol') {
      for (const d of this.doors) {
        if (!d.open || !d.playerOpened || d.noticed) continue;
        const c = { x: d.def.x, y: d.def.y };
        const dd = dist(res, c);
        if (dd < 330 && (Math.abs(angDiff(Math.atan2(c.y - res.y, c.x - res.x), res.heading)) < VISION_FOV / 2 + 0.2 || dd < 80) && crossings(res.x, res.y, c.x, c.y, this.blockers) === 0) {
          d.noticed = true;
          const stand = { x: d.def.x, y: d.def.y + (res.y < d.def.y ? -34 : 34) };
          startInvestigate(res, stand.x, stand.y, 'door', d.def.id);
          this.stats.investigations++; this.lastEvent = { kind: 'opendoor', t: this.clock };
          this.mark('?'); sfx.alert();
          this.setHint('He noticed an open door. Close doors quietly behind you.', 6, 'noticed');
          break;
        }
      }
    }
    // investigation outcomes
    const inv = res.inv;
    if (res.mode === 'investigate' && inv && res.invArrived) {
      if (inv.kind === 'door' && res.wait <= 2.2 && inv.ref) { const d = this.doorMap.get(inv.ref); if (d && d.open) { d.open = false; d.playerOpened = false; d.noticed = false; this.refreshBlockers(); sfx.click(); } }
      if (inv.kind === 'radio' && res.wait <= 2.4 && this.radio.on) { this.radio.on = false; sfx.click(); }
      if (inv.kind === 'search' && res.wait <= 1.0 && this.th.hidden && this.th.hideId === inv.ref) this.caught('found');
    }
  }

  private updateWorldTimers(dt: number) {
    if (this.tvBoost > 0) this.tvBoost = Math.max(0, this.tvBoost - dt);
    if (this.radio.on) {
      this.radio.t += dt; this.radio.pulse += dt;
      if (this.radio.pulse >= 2.2) { this.radio.pulse = 0; if (this.phase === 'playing') this.emitNoise(RADIO.x, RADIO.y, 380, 'radio', 'radio'); }
      if (this.radio.t > 26) this.radio.on = false;
    }
  }

  private updateDetection(dt: number) {
    const th = this.th, res = this.res;
    let seen = false, dd = 0;
    if (!th.hidden) {
      dd = dist(res, th);
      if (dd < VISION_RANGE) {
        const inCone = Math.abs(angDiff(Math.atan2(th.y - res.y, th.x - res.x), res.heading)) < VISION_FOV / 2;
        if ((inCone || dd < CLOSE_SENSE) && crossings(res.x, res.y, th.x, th.y, this.blockers) === 0) seen = true;
      }
    }
    if (seen) {
      const prox = 1 - dd / VISION_RANGE;
      let rate = 0.3 + 0.85 * Math.pow(prox, 1.4);
      rate *= th.moving ? (th.mode === 'dash' ? 1.75 : 1) : 0.5;
      rate *= 0.6 + 0.65 * this.lightAt(th.x, th.y);
      if (res.mode !== 'patrol') rate *= 1.15;
      this.detection = Math.min(1, this.detection + rate * dt);
      this.lastSeen = { x: th.x, y: th.y };
    } else {
      this.detection = Math.max(0, this.detection - (res.mode === 'suspicious' ? 0.55 : 0.4) * dt);
    }
    this.stats.maxDet = Math.max(this.stats.maxDet, this.detection);
    if (seen && this.detection > 0.2 && res.mode !== 'suspicious') {
      res.mode = 'suspicious'; res.path = null; res.stare = { x: th.x, y: th.y }; res.alerted = Math.min(3, res.alerted + 1);
      this.lastEvent = { kind: th.mode === 'dash' && th.moving ? 'dashseen' : 'seen', t: this.clock };
      this.mark('?'); sfx.alert(); this.stats.investigations++;
    }
    if (res.mode === 'suspicious') {
      if (seen) res.stare = { x: th.x, y: th.y };
      else if (this.detection < 0.08) {
        if (th.hidden && this.witness) { const h = HIDES.find((q) => q.id === this.witness)!; startInvestigate(res, h.use.x, h.use.y, 'search', h.id); }
        else startInvestigate(res, this.lastSeen.x, this.lastSeen.y, 'seen');
        res.alerted = Math.max(res.alerted, 1);
      }
    }
    if (this.detection >= 1) this.caught('seen');
  }

  // ================================================================ end states
  private caught(how: 'seen' | 'found') {
    if (this.phase !== 'playing') return;
    const th = this.th, res = this.res;
    this.phase = 'caught'; this.caseHeld = false; this.caseActive = false;
    sfx.caught();
    const room = roomName(th.x, th.y);
    const recent = this.lastEvent && this.clock - this.lastEvent.t < 14 ? this.lastEvent.kind : '';
    let title = 'SPOTTED', reason = '', tip = '';
    if (how === 'found') {
      title = 'FOUND HIDING';
      reason = 'Mr. Harlan saw you slip into your hiding spot, so he checked it the moment he got there.';
      tip = 'Break line of sight before you hide — he only searches places he watched you enter.';
    } else if ((th.mode === 'dash' && th.moving) || recent === 'dashseen') {
      title = 'SPOTTED WHILE DASHING';
      reason = `Mr. Harlan spotted you sprinting through ${room}. Dashing covers ground fast, but it makes you much easier to see — and it is very loud.`;
      tip = 'Sneak whenever the resident is nearby or within earshot. Save Dash for empty rooms.';
    } else if (recent === 'dash' || recent === 'step') {
      title = 'HEARD, THEN FOUND';
      reason = `Your footsteps carried and Mr. Harlan came to investigate. He found you in ${room}.`;
      tip = 'Heavy loot and dashing multiply the noise you make. The TV masks sound close to it.';
    } else if (recent === 'door' || recent === 'opendoor') {
      title = 'THE OPEN DOOR GAVE YOU AWAY';
      reason = `A door you opened caught Mr. Harlan's attention. When he came to check it, he found you in ${room}.`;
      tip = 'Close doors behind you — quiet closing takes a moment, so do it while he is far away.';
    } else if (recent === 'lock' || recent === 'loot' || recent === 'radio') {
      title = 'NOISE BROUGHT HIM';
      reason = `The noise you made drew Mr. Harlan over, and you were still in ${room} when he arrived.`;
      tip = 'Pick locks only when the hallway is clear, and use the TV or the radio to cover or redirect him.';
    } else {
      reason = `You stayed in Mr. Harlan's line of sight in ${room} for too long.`;
      tip = 'Use walls, doors and furniture to break line of sight — or hide and CASE his route before moving.';
    }
    void res;
    store.set({ phase: 'caught', caught: { title, reason, tip }, caseActive: false });
  }

  private finish() {
    if (this.phase !== 'playing') return;
    this.phase = 'complete';
    sfx.success();
    const loot = this.loot.filter((l) => l.taken).length;
    const tidy = !this.doors.some((d) => d.open && d.playerOpened);
    const badges: Badge[] = [
      { id: 'ghost', name: 'Ghost', desc: 'Never raised Mr. Harlan’s suspicion', earned: this.stats.maxDet < 0.2 },
      { id: 'silent', name: 'Silent Steps', desc: 'Nothing you did was ever heard', earned: this.stats.heard === 0 && this.stats.investigations === 0 },
      { id: 'haul', name: 'Full Haul', desc: 'Took every valuable in the house', earned: loot === this.loot.length },
      { id: 'tidy', name: 'Tidy Thief', desc: 'Left every door you opened closed', earned: tidy },
      { id: 'swift', name: 'Swift Hands', desc: 'Finished in under 3:00', earned: this.clock < 180 },
    ];
    const bonus = badges.filter((b) => b.earned).length * 100;
    store.set({
      phase: 'complete', caseActive: false,
      result: { time: this.clock, cash: this.cash + bonus, targetValue: 1500, lootCount: loot, lootTotal: this.loot.length, bonus, badges },
    });
  }

  // ================================================================ render
  private updateCamera(rdt: number, snap = false) {
    const cam = this.cameras.main;
    const W = cam.width, H = cam.height;
    const dpr = Math.max(1, W / Math.max(1, this.game.canvas.getBoundingClientRect().width || W));
    const cssH = H / dpr, cssW = W / dpr;
    let tz: number, cx: number, cy: number;
    if (this.phase === 'title' || this.phase === 'loading') {
      tz = Math.max(Math.min(W / 1180, H / 820), W / 1440);
      cx = 720; cy = 500;
    } else {
      const visH = clamp(cssH * 0.78, 340, 500);
      tz = (H / visH);
      tz = Math.min(tz, (W / 560)); // keep a sensible horizontal view on narrow screens
      if (this.caseActive) tz *= 1.12;
      const lead = this.th.hidden ? 0 : 14;
      cx = this.th.x + Math.cos(this.th.heading) * lead; cy = this.th.y + Math.sin(this.th.heading) * lead;
      if (this.phase === 'caught') { cx = (this.th.x + this.res.x) / 2; cy = (this.th.y + this.res.y) / 2; tz *= 1.1; }
    }
    void cssW;
    const k = snap ? 1 : 1 - Math.exp(-rdt * 4.5);
    this.camZ += (tz - this.camZ) * k;
    this.camCX += (cx - this.camCX) * (snap ? 1 : 1 - Math.exp(-rdt * 5));
    this.camCY += (cy - this.camCY) * (snap ? 1 : 1 - Math.exp(-rdt * 5));
    // clamp to world
    const hw = W / 2 / this.camZ, hh = H / 2 / this.camZ;
    const px = WORLD_W <= hw * 2 ? WORLD_W / 2 : clamp(this.camCX, hw - 20, WORLD_W - hw + 20);
    const py = WORLD_H <= hh * 2 ? WORLD_H / 2 : clamp(this.camCY, hh - 20, WORLD_H - hh + 20);
    cam.setZoom(this.camZ);
    cam.setScroll(px - W / 2, py - H / 2);
  }

  private render(rdt: number) {
    const th = this.th, res = this.res;
    const t = this.tnow;
    this.updateCamera(rdt);
    const playing = this.phase === 'playing' || this.phase === 'paused' || this.phase === 'caught' || this.phase === 'complete';

    // doors
    for (const d of this.doors) {
      const target = d.open ? d.g.open : d.g.closed;
      d.angle += (target - d.angle) * Math.min(1, rdt * 9);
      d.leaf.setRotation(d.angle);
    }
    // loot glows
    for (const l of this.loot) if (!l.taken) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + l.def.x);
      l.glow.setAlpha((l.def.target ? 0.5 : 0.28) + pulse * (l.def.target ? 0.3 : 0.14));
    }
    // TV flicker
    const tvOn = 0.2 + 0.07 * Math.sin(t * 13) * Math.sin(t * 5.3) + 0.04 * Math.sin(t * 31) + (this.tvBoost > 0 ? 0.1 : 0);
    this.tvGlow.setAlpha(tvOn).setScale(this.tvBoost > 0 ? 3.2 : 2.5);
    this.radioGlow.setAlpha(this.radio.on ? 0.3 + 0.15 * Math.sin(t * 9) : 0);
    // atmosphere
    for (const m of this.mists) m.img.setPosition(m.sx + Math.sin(t * 0.05 + m.ph) * 140, m.sy + Math.sin(t * 0.07 + m.ph) * 20).setAlpha(0.045 + 0.02 * Math.sin(t * 0.3 + m.ph));
    for (const m of this.motes) m.img.setPosition(m.x + Math.sin(t * 0.3 + m.ph) * m.sp * 2, m.y + Math.cos(t * 0.23 + m.ph) * m.sp * 2).setAlpha(0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 0.9 + m.ph * 3)));

    // characters
    const moveStride = th.mode === 'dash' ? 72 : 46;
    const showThief = !th.hidden;
    this.thSprite.setVisible(showThief); this.thShadow.setVisible(showThief);
    if (showThief) {
      const frame = th.moving ? `thief_${th.mode}_${Math.floor(((th.walk / moveStride) % 1) * 8) % 8}` : 'thief_idle';
      this.thSprite.setFrame(frame).setPosition(th.x, th.y).setRotation(th.heading);
      const breathe = th.moving ? 1 : 1 + Math.sin(t * 2.2) * 0.012;
      this.thSprite.setScale((1 / 3) * breathe * (th.mode === 'sneak' && th.moving ? 0.97 : 1));
      this.thShadow.setPosition(th.x + 3, th.y + 6).setRotation(th.heading);
      this.thSprite.setTint(TINT(this.lightAt(th.x, th.y)));
    }
    const rframe = res.moving ? `res_walk_${Math.floor(((res.walk / 50) % 1) * 8) % 8}` : 'res_idle';
    this.resSprite.setFrame(rframe).setPosition(res.x, res.y).setRotation(res.heading).setTint(TINT(this.lightAt(res.x, res.y)));
    this.resShadow.setPosition(res.x + 3, res.y + 6).setRotation(res.heading);

    // resident marker + detection ring
    this.uiG.clear();
    if (this.markTimer > 0) {
      this.markTimer -= rdt;
      this.resMark.setPosition(res.x, res.y - 40 + Math.sin(t * 6) * 1.5).setAlpha(clamp(this.markTimer * 2, 0, 1));
      if (this.markTimer <= 0) this.resMark.setVisible(false);
    }
    if (playing && (this.detection > 0.015)) {
      const d = this.detection;
      const col = d > 0.66 ? 0xe5533f : d > 0.33 ? 0xf0a640 : 0xf3e4bd;
      this.uiG.lineStyle(4, 0x07090c, 0.55); this.uiG.beginPath(); this.uiG.arc(res.x, res.y - 28, 11, 0, Math.PI * 2); this.uiG.strokePath();
      this.uiG.lineStyle(3, col, 0.95); this.uiG.beginPath(); this.uiG.arc(res.x, res.y - 28, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * d); this.uiG.strokePath();
    }
    this.drawCone();

    // ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.t += rdt * (this.phase === 'playing' ? this.timeScale : 1) / 0.9;
      if (r.t >= 1) { this.ripples.splice(i, 1); continue; }
      const e = 1 - Math.pow(1 - r.t, 2.2);
      this.uiG.lineStyle(2, r.masked ? 0x7aaaff : 0xe6c98b, 0.5 * (1 - r.t));
      this.uiG.strokeCircle(r.x, r.y, r.r * e);
    }

    if (this.phase === 'title') { this.hideIndicators(); this.fcG.clear(); this.fcGhost.setVisible(false); this.fcTexts.forEach((q) => q.setVisible(false)); this.actText.setVisible(false); this.exitText.setAlpha(0.0); return; }
    this.drawPlayerUi(rdt);
    this.drawForecast();
  }

  private drawCone() {
    const g = this.coneG, res = this.res;
    g.clear();
    const N = 44, a0 = res.heading - VISION_FOV / 2;
    const ds: number[] = [];
    for (let i = 0; i <= N; i++) ds.push(castRay(res.x, res.y, a0 + (VISION_FOV * i) / N, VISION_RANGE, this.blockers));
    const col = this.detection > 0.6 ? 0xff5a44 : res.mode === 'suspicious' ? 0xffa43a : res.mode === 'investigate' ? 0xffd488 : 0xfff0cc;
    const layers: [number, number][] = [[1, 0.075], [0.7, 0.07], [0.42, 0.07], [0.2, 0.06]];
    for (const [k, a] of layers) {
      g.fillStyle(col, a);
      for (let i = 0; i < N; i++) {
        const d0 = Math.min(ds[i], VISION_RANGE * k), d1 = Math.min(ds[i + 1], VISION_RANGE * k);
        const a1 = a0 + (VISION_FOV * i) / N, a2 = a0 + (VISION_FOV * (i + 1)) / N;
        g.fillTriangle(res.x, res.y, res.x + Math.cos(a1) * d0, res.y + Math.sin(a1) * d0, res.x + Math.cos(a2) * d1, res.y + Math.sin(a2) * d1);
      }
    }
    g.fillStyle(col, 0.05); g.fillCircle(res.x, res.y, CLOSE_SENSE);
  }

  private hideIndicators() {
    for (const it of this.inters) { it.badge.setVisible(false); it.icon.setVisible(false); it.label.setVisible(false); }
  }

  private drawPlayerUi(rdt: number) {
    const th = this.th, g = this.uiG, t = this.tnow;
    const playing = this.phase === 'playing';
    // path + destination
    if (th.path.length && !th.hidden) {
      let px = th.x, py = th.y, carry = 0;
      g.fillStyle(BRASS, 0.85);
      for (const p of th.path) {
        const seg = Math.hypot(p.x - px, p.y - py);
        let d = 13 - carry;
        while (d < seg) { const k = d / seg; g.fillCircle(px + (p.x - px) * k, py + (p.y - py) * k, 2.1); d += 13; }
        carry = (carry + seg) % 13; px = p.x; py = p.y;
      }
      if (th.dest) {
        const pr = 9 + Math.sin(t * 5) * 1.5;
        g.lineStyle(2, BRASS, 0.95); g.strokeCircle(th.dest.x, th.dest.y, pr);
        g.fillStyle(BRASS, 1); g.fillCircle(th.dest.x, th.dest.y, 3);
      }
    }
    // action ring
    const a = th.action;
    if (a && a.kind !== 'unhide' || (a && a.kind === 'unhide')) {
      const prog = clamp(a!.t / a!.dur, 0, 1);
      const cx = th.hidden ? th.x : th.x, cy = th.y - 4;
      g.lineStyle(5, 0x07090c, 0.6); g.beginPath(); g.arc(cx, cy, 24, 0, Math.PI * 2); g.strokePath();
      g.lineStyle(3.5, BRASS, 1); g.beginPath(); g.arc(cx, cy, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); g.strokePath();
      this.actText.setText(a!.label.toUpperCase()).setPosition(cx, cy - 36).setVisible(true).setAlpha(1);
    } else this.actText.setVisible(false);
    // hidden marker
    if (th.hidden) {
      const h = HIDES.find((q) => q.id === th.hideId)!;
      g.lineStyle(2, BRASS, 0.5 + 0.3 * Math.sin(t * 3)); g.strokeCircle(h.x, h.y, 26 + Math.sin(t * 3) * 2);
    }
    // exit
    const ex = EXIT_ZONE.x + EXIT_ZONE.w / 2, ey = EXIT_ZONE.y + EXIT_ZONE.h / 2;
    const active = this.hasTarget;
    this.exitText.setAlpha(active ? 1 : 0.55).setColor(active ? '#f3e4bd' : '#8d8f96').setPosition(ex, EXIT_ZONE.y - 14);
    g.lineStyle(2, active ? BRASS : 0x8d8f96, active ? 0.8 + 0.2 * Math.sin(t * 4) : 0.35);
    g.strokeRoundedRect(EXIT_ZONE.x, EXIT_ZONE.y, EXIT_ZONE.w, EXIT_ZONE.h, 8);
    if (active) { g.fillStyle(BRASS, 0.08 + 0.05 * Math.sin(t * 4)); g.fillRoundedRect(EXIT_ZONE.x, EXIT_ZONE.y, EXIT_ZONE.w, EXIT_ZONE.h, 8); }
    // objective compass
    if (playing && !th.hidden) {
      const obj = this.hasTarget ? { x: ex, y: ey } : { x: LOOT[4].x, y: LOOT[4].y };
      const d = Math.hypot(obj.x - th.x, obj.y - th.y);
      if (d > 170 && !this.loot[4].taken || (this.hasTarget && d > 170)) {
        const ang = Math.atan2(obj.y - th.y, obj.x - th.x);
        const rx = th.x + Math.cos(ang) * 48, ry = th.y + Math.sin(ang) * 48;
        g.fillStyle(BRASS, 0.55 + 0.2 * Math.sin(t * 4));
        g.fillTriangle(rx + Math.cos(ang) * 8, ry + Math.sin(ang) * 8, rx + Math.cos(ang + 2.5) * 6, ry + Math.sin(ang + 2.5) * 6, rx + Math.cos(ang - 2.5) * 6, ry + Math.sin(ang - 2.5) * 6);
      }
    }
    // indicators
    for (const it of this.inters) {
      const info = this.avail(it);
      let target = 0;
      if (info && this.phase === 'playing') {
        const d = Math.hypot(th.x - it.x, th.y - it.y);
        const hiddenOk = th.hidden ? it.kind === 'hide' && th.hideId === it.ref : true;
        if (hiddenOk && (d < it.showR || (it.kind === 'hide' && th.hidden)) && !(th.action && th.action.ref === it.ref)) target = 1;
        if (it.kind === 'exit' && this.hasTarget) target = d < 260 ? 1 : 0;
      }
      it.vis += (target - it.vis) * Math.min(1, rdt * 10);
      const show = it.vis > 0.03 && info;
      it.badge.setVisible(!!show); it.icon.setVisible(!!show); it.label.setVisible(!!show);
      if (!show || !info) continue;
      const bob = Math.sin(t * 3 + it.x) * 1.2;
      const sc = 0.27 * (0.8 + 0.2 * it.vis);
      it.badge.setPosition(it.ax, it.ay + bob).setScale(sc).setAlpha(it.vis);
      if (it.lastIcon !== info.icon) { it.icon.setTexture('ico_' + info.icon); it.lastIcon = info.icon; }
      it.icon.setPosition(it.ax, it.ay + bob).setAlpha(it.vis);
      if (it.lastLabel !== info.label) { it.label.setText(info.label.toUpperCase()); it.lastLabel = info.label; }
      it.label.setPosition(it.ax, it.ay + 25 + bob).setAlpha(it.vis);
    }
  }

  private drawForecast() {
    const g = this.fcG;
    g.clear();
    if (!this.caseActive) { this.fcGhost.setVisible(false); this.fcTexts.forEach((q) => q.setVisible(false)); return; }
    const fc = predict(this.res, 6, this.env);
    // path
    let last = fc[0];
    for (let i = 1; i < fc.length; i++) {
      const p = fc[i];
      const a = 0.85 - (p.t / 6) * 0.45;
      if (p.m || last.m) { g.lineStyle(3, 0x07090c, a * 0.5); g.lineBetween(last.x, last.y, p.x, p.y); g.lineStyle(1.6, 0xf0cf86, a); g.lineBetween(last.x, last.y, p.x, p.y); }
      last = p;
    }
    // waiting indicator (pulsing ring where he'll linger)
    const end = fc[fc.length - 1];
    g.lineStyle(2, 0xf0cf86, 0.9); g.strokeCircle(end.x, end.y, 17);
    for (let k = 0; k < 3; k++) {
      const p = fc[(k + 1) * 20];
      if (!p) continue;
      g.fillStyle(0x07090c, 0.8); g.fillCircle(p.x, p.y, 7);
      g.lineStyle(1.5, 0xf0cf86, 1); g.strokeCircle(p.x, p.y, 7);
      this.fcTexts[k].setText(`${(k + 1) * 2}s`).setPosition(p.x, p.y).setVisible(true).setScale(0.36);
    }
    this.fcGhost.setVisible(true).setPosition(end.x, end.y).setRotation(end.h).setAlpha(0.5);
  }

  // ================================================================ HUD bridge
  private pushHud(force: boolean) {
    const th = this.th, res = this.res;
    const mm = Math.floor(this.clock / 60), ss = Math.floor(this.clock % 60);
    store.set({
      timeStr: `${mm}:${ss.toString().padStart(2, '0')}`,
      detection: Math.round(this.detection * 50) / 50,
      resMode: res.mode,
      resLabel: res.label,
      noise: Math.round(this.noiseLevel * 20) / 20,
      light: Math.round(this.lightAt(th.x, th.y) * 10) / 10,
      heavy: th.heavyN > 0,
      canCase: this.canCase(),
      caseActive: this.caseActive,
      cash: this.cash,
      lootCount: this.loot.filter((l) => l.taken).length,
    });
    if (force) this.updateObjective();
    // audio mix: TV murmur by proximity
    const d = Math.hypot(th.x - TV.x, th.y - TV.y);
    const lvl = (this.phase === 'playing' || this.phase === 'title') ? Math.pow(clamp(1 - d / 520, 0, 1), 2) * (this.tvBoost > 0 ? 1.6 : 1) : 0;
    sfx.setTv(lvl);
    void this.resWasWait;
  }
}
