import { useEffect, useRef, useSyncExternalStore } from "react";
import { commands, store } from "../game/store";

// Virtual joystick + action buttons — ONLY during gameplay on touch/mobile
// Respects AAA rules: thumb zone bottom-third, 60px targets, safe-area, not on Home
// PUBG/COD reference: joystick left thumb zone, actions right, no overlap with HUD

type Vec = { x: number; y: number };
let stickVec: Vec = { x: 0, y: 0 };
let stickActive = false;
export function getStick(): Vec & { active: boolean } {
  return { ...stickVec, active: stickActive };
}

export default function MobileControls() {
  const phase = useSyncExternalStore(store.subscribe, () => store.get().phase);
  const isPlaying = phase === "playing";

  // Don't render at all on Home/Stages/Settings/Loading — fixes laptop preview overlap
  if (!isPlaying) return null;

  return <MobileControlsInner />;
}

function MobileControlsInner() {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const touchId = useRef<number | null>(null);

  useEffect(() => {
    const base = baseRef.current!;
    const knob = knobRef.current!;
    const maxR = 44;
    const setKnob = (dx: number, dy: number) => {
      const len = Math.hypot(dx, dy);
      const nx = len > 0 ? dx / len : 0;
      const ny = len > 0 ? dy / len : 0;
      const clamped = Math.min(len, maxR);
      knob.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
      const norm = clamped / maxR;
      stickVec = { x: nx * norm, y: ny * norm };
      stickActive = norm > 0.12;
    };
    const reset = () => {
      knob.style.transform = `translate(0px, 0px)`;
      stickVec = { x: 0, y: 0 };
      stickActive = false;
    };
    const onStart = (e: PointerEvent) => {
      if (touchId.current !== null) return;
      touchId.current = e.pointerId;
      base.setPointerCapture(e.pointerId);
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      setKnob(e.clientX - cx, e.clientY - cy);
      e.preventDefault();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== touchId.current) return;
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      setKnob(e.clientX - cx, e.clientY - cy);
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerId !== touchId.current) return;
      touchId.current = null;
      reset();
    };
    base.addEventListener("pointerdown", onStart);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    return () => {
      base.removeEventListener("pointerdown", onStart);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      (window as any).__hushStick = getStick();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 flex select-none"
      style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}
    >
      {/* Hide on desktop fine-pointer wide — Hud handles controls there */}
      <style>{`@media (pointer: fine) and (min-width: 900px) { .mobile-only { display:none !important; } }`}</style>

      {/* Left: joystick — thumb zone bottom-6 left-4, 112px base, 56px knob, 44px maxR */}
      <div className="mobile-only absolute bottom-6 left-4 flex h-28 w-28 sm:h-28 sm:w-28 items-center justify-center">
        <div
          ref={baseRef}
          className="pointer-events-auto relative flex h-28 w-28 items-center justify-center rounded-full border border-brass/25 bg-black/30 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
          style={{ touchAction: "none" }}
          aria-label="Move joystick"
        >
          {/* outer ring + inner deadzone */}
          <div className="absolute h-16 w-16 rounded-full border border-bone/10 bg-bone/5" />
          <div className="absolute h-6 w-6 rounded-full bg-bone/10 border border-bone/10" />
          {/* knob */}
          <div ref={knobRef} className="absolute h-14 w-14 rounded-full border border-brass bg-gradient-to-b from-[#e8c99a] to-[#c8a15a] shadow-[0_4px_16px_rgba(0,0,0,0.5)] flex items-center justify-center" style={{ transition: "transform 40ms linear" }}>
            <div className="h-3 w-3 rounded-full bg-[#17120a]/15 border border-[#17120a]/10" />
          </div>
          {/* cardinal ticks */}
          <div className="pointer-events-none absolute h-full w-full rounded-full opacity-20">
            <div className="absolute left-1/2 top-1 h-2 w-px -translate-x-1/2 bg-bone/30" />
            <div className="absolute left-1/2 bottom-1 h-2 w-px -translate-x-1/2 bg-bone/30" />
            <div className="absolute top-1/2 left-1 h-2 w-2 -translate-y-1/2 flex items-center"><div className="h-px w-2 bg-bone/30" /></div>
            <div className="absolute top-1/2 right-1 h-2 w-2 -translate-y-1/2 flex items-center justify-end"><div className="h-px w-2 bg-bone/30" /></div>
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/50 px-2 py-0.5 text-[9px] font-medium tracking-[0.12em] text-bone/40 border border-bone/10 hidden sm:block">DRAG TO MOVE</div>
      </div>

      {/* Right: CASE + SNEAK/DASH — thumb zone bottom-6 right-4 */}
      <div className="mobile-only absolute bottom-6 right-4 flex flex-col items-end gap-2">
        {/* CASE — 64px thumb target, brass ring, haptics */}
        <button
          onPointerDown={(e) => { e.preventDefault(); commands.setCase(true); if (navigator.vibrate) navigator.vibrate(12); }}
          onPointerUp={() => commands.setCase(false)}
          onPointerCancel={() => commands.setCase(false)}
          onPointerLeave={() => commands.setCase(false)}
          className="pointer-events-auto flex h-[64px] w-[64px] sm:h-[64px] sm:w-[64px] items-center justify-center rounded-full border-2 border-brass bg-char/85 text-brass-lt shadow-[0_4px_16px_rgba(0,0,0,0.5)] active:scale-95 hover:border-brass-lt transition"
          style={{ touchAction: "none" }}
          aria-label="Hold CASE to forecast"
        >
          <span className="flex flex-col items-center leading-none">
            <span className="font-display text-[11px] font-bold tracking-[0.16em] leading-none">CASE</span>
            <span className="text-[8px] font-medium tracking-[0.08em] text-bone/60 leading-none mt-0.5">HOLD</span>
          </span>
        </button>
        {/* SNEAK / DASH — 44px height, pill */}
        <div className="pointer-events-auto flex gap-1.5 rounded-full bg-black/30 backdrop-blur p-1 border border-bone/10">
          <button onPointerDown={(e)=>{e.preventDefault(); commands.setMode('sneak'); if(navigator.vibrate) navigator.vibrate(8);}} className="inline-flex h-9 items-center justify-center rounded-full bg-char/80 px-3.5 text-[11px] font-semibold tracking-[0.1em] text-bone border border-bone/15 hover:bg-char/90 active:scale-95 transition">SNEAK</button>
          <button onPointerDown={(e)=>{e.preventDefault(); commands.setMode('dash'); if(navigator.vibrate) navigator.vibrate(8);}} className="inline-flex h-9 items-center justify-center rounded-full bg-brass px-3.5 text-[11px] font-bold tracking-[0.1em] text-[#17120a] shadow hover:brightness-105 active:scale-95 transition">DASH</button>
        </div>
      </div>
    </div>
  );
}
