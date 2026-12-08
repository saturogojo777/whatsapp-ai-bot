import { useEffect, useState, useSyncExternalStore } from "react";
import { Ear, Eye, Footprints, Gem, Moon, Pause, Sun, Timer, Weight, Zap } from "lucide-react";
import { commands, store, type HudState } from "../game/store";
import { LogoMark } from "./Logo";

export function useHud(): HudState {
  return useSyncExternalStore(store.subscribe, store.get);
}

const fmt = (n: number) => "$" + n.toLocaleString("en-US");

function StealthPanel({ s }: { s: HudState }) {
  const det = s.detection;
  const alert = det >= 0.66;
  const warn = det > 0.15 || s.resMode !== "patrol";
  const status = alert ? "ALMOST SPOTTED" : s.resMode === "suspicious" ? "SUSPICIOUS" : s.resMode === "investigate" ? "INVESTIGATING" : det > 0.02 ? "NOTICED" : "UNSEEN";
  const tone = alert ? "text-alarm" : warn ? "text-amber-300" : "text-emerald-300";
  const R = 20, C = 2 * Math.PI * R;
  const ringCol = alert ? "#d9503f" : det > 0.33 ? "#f0a640" : "#ecd29a";
  const segs = 10, on = Math.round(s.noise * segs);
  return (
    <div className="panel flex items-center gap-3 rounded-2xl px-3 py-2">
      <div className="relative h-[50px] w-[50px] shrink-0">
        <svg viewBox="0 0 50 50" className="h-full w-full -rotate-90">
          <circle cx="25" cy="25" r={R} fill="rgba(0,0,0,0.35)" stroke="rgba(236,230,214,0.12)" strokeWidth="4" />
          <circle cx="25" cy="25" r={R} fill="none" stroke={ringCol} strokeWidth="4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.max(0.02, det))} style={{ transition: "stroke-dashoffset 120ms linear, stroke 200ms" }} />
        </svg>
        <Eye className={`absolute inset-0 m-auto h-5 w-5 ${tone}`} strokeWidth={2} />
      </div>
      <div className="min-w-[150px]">
        <div className="flex items-baseline justify-between gap-3">
          <span className={`font-display text-[15px] font-semibold tracking-[0.14em] ${tone}`}>{status}</span>
          <span className="font-display text-[10px] tracking-[0.2em] text-bone/45">STEALTH</span>
        </div>
        <div className="mt-0.5 truncate text-[11px] text-bone/65">Mr. Harlan · {s.resLabel}</div>
        <div className="mt-1.5 flex items-center gap-2">
          <Ear className="h-3 w-3 text-bone/55" />
          <div className="flex h-[7px] flex-1 gap-[2px]">
            {Array.from({ length: segs }).map((_, i) => (
              <div key={i} className="flex-1 rounded-[1px]" style={{ background: i < on ? (i > 6 ? "#d9503f" : i > 3 ? "#e0a84a" : "#c8a15a") : "rgba(236,230,214,0.12)", transition: "background 120ms" }} />
            ))}
          </div>
          <span className="flex items-center gap-1 text-[10px] font-medium tracking-wider text-bone/55">
            {s.light < 0.4 ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
            {s.light < 0.4 ? "SHADOW" : "LIT"}
          </span>
        </div>
      </div>
    </div>
  );
}

function ModeButton({ active, onPress, icon, label, sub }: { active: boolean; onPress: () => void; icon: React.ReactNode; label: string; sub: string }) {
  return (
    <button
      onPointerDown={(e) => { e.preventDefault(); onPress(); }}
      className={`pointer-events-auto flex h-[54px] min-w-[96px] items-center gap-2 rounded-xl px-3 text-left transition-all ${active ? "btn-brass" : "btn-ghost"}`}
    >
      <span className={active ? "text-[#17120a]" : "text-brass"}>{icon}</span>
      <span className="leading-tight">
        <span className="block font-display text-[15px] font-semibold tracking-[0.14em]">{label}</span>
        <span className={`block text-[9.5px] font-medium tracking-wider ${active ? "text-[#17120a]/70" : "text-bone/50"}`}>{sub}</span>
      </span>
    </button>
  );
}

function CaseButton({ s }: { s: HudState }) {
  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    commands.setCase(true);
  };
  const up = () => commands.setCase(false);
  const ready = s.canCase;
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={up}
        onLostPointerCapture={up}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Hold CASE"
        className={`pointer-events-auto relative flex h-[84px] w-[84px] items-center justify-center rounded-full border-2 transition-all duration-200 ${
          s.caseActive ? "scale-105 border-brass-lt bg-brass/90 text-[#17120a] shadow-[0_0_34px_rgba(236,210,154,0.65)]"
            : ready ? "border-brass bg-char/85 text-brass-lt" : "border-bone/20 bg-char/70 text-bone/40"
        }`}
        style={ready && !s.caseActive ? { animation: "breathe 1.8s ease-in-out infinite" } : undefined}
      >
        <span className="absolute inset-[5px] rounded-full border border-current opacity-30" />
        <span className="flex flex-col items-center">
          <Timer className="h-6 w-6" strokeWidth={1.8} />
          <span className="mt-0.5 font-display text-[15px] font-semibold tracking-[0.2em]">CASE</span>
        </span>
      </button>
      <span className="rounded-full bg-black/55 px-2 py-0.5 text-[9.5px] font-medium tracking-[0.16em] text-bone/70">
        {s.caseActive ? "TIME ×0.25" : ready ? "HOLD TO FORECAST" : "HIDE FIRST"}
      </span>
    </div>
  );
}

function Toast({ s }: { s: HudState }) {
  const [shown, setShown] = useState<HudState["toast"]>(null);
  useEffect(() => {
    if (!s.toast) return;
    setShown(s.toast);
    const t = setTimeout(() => setShown(null), 4200);
    return () => clearTimeout(t);
  }, [s.toast]);
  if (!shown) return null;
  const col = shown.tone === "warn" ? "border-amber-400/60 text-amber-100" : shown.tone === "good" ? "border-emerald-400/50 text-emerald-100" : "border-brass/50 text-bone";
  return (
    <div key={shown.id} className={`panel max-w-full rounded-xl border px-4 py-2 text-center text-[12.5px] font-medium ${col}`} style={{ animation: "toast 4.2s ease-in-out both" }}>
      {shown.text}
    </div>
  );
}

export default function Hud({ s }: { s: HudState }) {
  if (s.phase !== "playing" && s.phase !== "paused") return null;
  const target = s.hasTarget;
  return (
    <div className="hud-zoom pointer-events-none fixed inset-0 select-none" style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
      {s.caseActive && (
        <>
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(10,12,16,0) 38%, rgba(10,10,12,0.72) 100%)", animation: "fade-in 0.3s both" }} />
          <div className="absolute inset-0 border-[3px] border-brass/40" style={{ boxShadow: "inset 0 0 60px rgba(200,161,90,0.25)" }} />
        </>
      )}
      {/* top row */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3">
        <div className="panel w-[262px] shrink-0 rounded-2xl px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <LogoMark size={17} />
            <span className="font-display text-[10.5px] font-semibold uppercase tracking-[0.3em] text-brass">Hush Haul</span>
          </div>
          <div className="mt-1 font-display text-[15px] font-semibold uppercase tracking-[0.08em] text-bone">M01 · The Maple Bungalow</div>
          <div className="mt-1.5 flex items-start gap-2 border-t border-brass/20 pt-1.5">
            <span className={`mt-[3px] h-2 w-2 shrink-0 rotate-45 ${target ? "bg-emerald-300" : "bg-brass"}`} />
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold leading-tight text-bone">{s.objective}</div>
              <div className="text-[10.5px] leading-snug text-bone/55">{s.objectiveSub}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <StealthPanel s={s} />
          {s.caseActive && (
            <div className="panel rounded-full px-3 py-1 font-display text-[11px] font-medium tracking-[0.2em] text-brass-lt" style={{ animation: "pop 0.3s both" }}>
              CASE · RESIDENT FORECAST · 6 SEC
            </div>
          )}
          {s.heavy && !s.caseActive && (
            <div className="panel flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-medium tracking-[0.14em] text-amber-200">
              <Weight className="h-3 w-3" /> HEAVY LOAD · LOUDER
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-start gap-2">
          <div className="flex flex-col items-end gap-1.5">
            <div className="panel flex items-center gap-2 rounded-2xl px-3.5 py-2">
              <span className="font-display text-[11px] font-medium tracking-[0.2em] text-brass">CASH</span>
              <span className="font-display text-[20px] font-semibold leading-none tracking-wide text-bone tabular-nums">{fmt(s.cash)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="panel flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums text-bone/80">
                <Gem className="h-3 w-3 text-brass" /> {s.lootCount}/{s.lootTotal}
              </div>
              <div className="panel flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums text-bone/80">
                <Timer className="h-3 w-3 text-brass" /> {s.timeStr}
              </div>
            </div>
          </div>
          <button
            aria-label="Pause"
            onPointerDown={(e) => { e.preventDefault(); commands.pause(); }}
            className="panel pointer-events-auto flex h-[46px] w-[46px] items-center justify-center rounded-2xl text-brass-lt active:scale-95"
          >
            <Pause className="h-5 w-5" fill="currentColor" />
          </button>
        </div>
      </div>

      {/* bottom */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
        <div className="flex flex-col gap-1.5">
          <div className="panel flex gap-1.5 rounded-2xl p-1.5">
            <ModeButton active={s.mode === "sneak"} onPress={() => commands.setMode("sneak")} icon={<Footprints className="h-5 w-5" />} label="SNEAK" sub="QUIET · SLOW" />
            <ModeButton active={s.mode === "dash"} onPress={() => commands.setMode("dash")} icon={<Zap className="h-5 w-5" />} label="DASH" sub="FAST · LOUD" />
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2 pb-1">
          <div className="w-full max-w-[460px]"><div className="flex justify-center"><Toast s={s} /></div></div>
          {s.hint && !s.caseActive && (
            <div className="panel max-w-[460px] rounded-full px-4 py-1.5 text-center text-[11.5px] leading-snug text-bone/85" style={{ animation: "fade-up 0.4s both" }}>
              {s.hint}
            </div>
          )}
        </div>
        <CaseButton s={s} />
      </div>
    </div>
  );
}
