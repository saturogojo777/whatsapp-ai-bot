// Tiny external store bridging the Phaser scene and the React HUD.

export type Phase = 'loading' | 'title' | 'playing' | 'paused' | 'caught' | 'complete';
export type MoveMode = 'sneak' | 'dash';

export interface Badge { id: string; name: string; desc: string; earned: boolean }
export interface MissionResult {
  time: number; cash: number; targetValue: number; lootCount: number; lootTotal: number; bonus: number;
  badges: Badge[];
}
export interface CaughtInfo { title: string; reason: string; tip: string }

export interface HudState {
  phase: Phase;
  cash: number;
  hasTarget: boolean;
  lootCount: number;
  lootTotal: number;
  objective: string;
  objectiveSub: string;
  timeStr: string;
  detection: number;
  resMode: 'patrol' | 'suspicious' | 'investigate';
  resLabel: string;
  noise: number;
  light: number;
  heavy: boolean;
  mode: MoveMode;
  canCase: boolean;
  caseActive: boolean;
  hint: string | null;
  toast: { id: number; text: string; tone: 'info' | 'warn' | 'good' } | null;
  caught: CaughtInfo | null;
  result: MissionResult | null;
  soundOn: boolean;
}

export const initialHud: HudState = {
  phase: 'loading', cash: 0, hasTarget: false, lootCount: 0, lootTotal: 5,
  objective: 'Steal the Heirloom Brass Clock', objectiveSub: 'Study door is locked — find a way in',
  timeStr: '0:00', detection: 0, resMode: 'patrol', resLabel: 'Watching TV', noise: 0, light: 0.3, heavy: false,
  mode: 'sneak', canCase: false, caseActive: false, hint: null, toast: null, caught: null, result: null, soundOn: true,
};

export interface Commands {
  start(): void;
  restart(): void;
  pause(): void;
  resume(): void;
  quit(): void;
  setMode(m: MoveMode): void;
  setCase(on: boolean): void;
  toggleSound(): void;
}
const noop = () => {};
export const commands: Commands = {
  start: noop, restart: noop, pause: noop, resume: noop, quit: noop, setMode: noop, setCase: noop, toggleSound: noop,
};

type Listener = () => void;
class Store {
  private state: HudState = { ...initialHud };
  private listeners = new Set<Listener>();
  get = () => this.state;
  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => { this.listeners.delete(l); };
  };
  set(p: Partial<HudState>) {
    let changed = false;
    for (const k of Object.keys(p) as (keyof HudState)[]) {
      if (this.state[k] !== p[k]) { changed = true; break; }
    }
    if (!changed) return;
    this.state = { ...this.state, ...p };
    this.listeners.forEach((l) => l());
  }
}
export const store = new Store();
