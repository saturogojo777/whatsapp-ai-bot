import { useEffect, useRef, useSyncExternalStore } from "react";
import { commands, store } from "../game/store";

// Virtual joystick + action buttons — ONLY during gameplay on touch/mobile
// Respects AAA rules: thumb zone bottom-third, 60px targets, safe-area, not on Home

type Vec = { x: number; y: number };
let stickVec: Vec = { x: 0, y: 0 };
let stickActive = false;
export function getStick(): Vec & { active: boolean } {
  return { ...stickVec, active: stickActive };
}

export default function MobileControls() {
  const phase = useSyncExternalStore(store.subscribe, () => store.get().phase);
  const isPlaying = phase === "playing";

  // Don't render at all on Home/Stages/Settings/Loading — fixes laptop preview overlap seen in screenshot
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
      className="pointer-events-none fixed inset-0 z-30 flex"
      style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}
    >
      {/* Use media query via CSS: hidden on fine-pointer desktops, visible on touch */}
      <style>{`@media (pointer: fine) and (min-width: 900px) { .mobile-only { display:none !important; } }`}</style>
      <div className="mobile-only absolute bottom-6 left-4 flex h-28 w-28 items-center justify-center">
        <div
          ref={baseRef}
          className="pointer-events-auto relative flex h-28 w-28 items-center justify-center rounded-full border border-brass/30 bg-black/30 backdrop-blur-md"
          style={{ touchAction: "none" }}
        >
          <div className="absolute h-14 w-14 rounded-full border border-brass/20 bg-bone/5" />
          <div ref={knobRef} className="absolute h-14 w-14 rounded-full border border-brass bg-brass/90 shadow-[0_4px_16px_rgba(0,0,0,0.5)]" style={{ transition: "transform 40ms linear" }} />
        </div>
      </div>
      <div className="mobile-only absolute bottom-6 right-4 flex flex-col items-end gap-2">
        <button
          onPointerDown={(e) => { e.preventDefault(); commands.setCase(true); }}
          onPointerUp={() => commands.setCase(false)}
          onPointerCancel={() => commands.setCase(false)}
          onPointerLeave={() => commands.setCase(false)}
          className="pointer-events-auto flex h-[64px] w-[64px] items-center justify-center rounded-full border-2 border-brass bg-char/85 text-brass-lt active:scale-95"
          style={{ touchAction: "none" }}
        >
          <span className="font-display text-[11px] font-bold tracking-[0.18em]">CASE</span>
        </button>
        <div className="pointer-events-auto flex gap-2">
          <button onPointerDown={(e)=>{e.preventDefault(); commands.setMode('sneak');}} className="rounded-full bg-char/80 px-3 py-2 text-[11px] font-medium tracking-[0.16em] text-bone border border-bone/15">SNEAK</button>
          <button onPointerDown={(e)=>{e.preventDefault(); commands.setMode('dash');}} className="rounded-full bg-brass px-3 py-2 text-[11px] font-bold tracking-[0.16em] text-[#17120a]">DASH</button>
        </div>
      </div>
    </div>
  );
}
