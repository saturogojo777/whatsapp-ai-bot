import { useState } from "react";
import {
  Award, DoorClosed, Eye, Footprints, Ghost, Gem, Hand, Home, Lock, MousePointerClick, Play, RotateCcw, Timer,
  Tv, Volume2, VolumeX, X, Zap,
} from "lucide-react";
import { commands, type Badge, type HudState } from "../game/store";
import { LogoMark, Wordmark } from "./Logo";

const fmtTime = (t: number) => `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, "0")}`;

export function Loading({ s }: { s: HudState }) {
  const gone = s.phase !== "loading";
  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#07090d] transition-opacity duration-700 ${gone ? "pointer-events-none opacity-0" : "opacity-100"}`}>
      <LogoMark size={56} />
      <Wordmark className="text-2xl" />
      <div className="relative h-[3px] w-48 overflow-hidden rounded-full bg-bone/10">
        <div className="absolute inset-y-0 w-1/3 rounded-full bg-brass" style={{ animation: "shimmer 1.2s linear infinite" }} />
      </div>
      <div className="text-[11px] tracking-[0.24em] text-bone/50">PREPARING THE MAPLE BUNGALOW…</div>
    </div>
  );
}

const HOW: { icon: React.ReactNode; title: string; body: string }[] = [
  { icon: <MousePointerClick className="h-5 w-5" />, title: "Tap to move", body: "Tap or click a destination to plot a path. Tap the thief or the marker again to stop (Space also stops)." },
  { icon: <Footprints className="h-5 w-5" />, title: "Sneak & Dash", body: "Sneak is quiet and hard to spot. Dash is fast but loud and easy to see. Heavy loot makes both louder. (Shift toggles)" },
  { icon: <Hand className="h-5 w-5" />, title: "Interact", body: "Tap glowing objects — doors, loot, the lock, hiding spots, TV, radio. The thief walks over and does it for you." },
  { icon: <DoorClosed className="h-5 w-5" />, title: "Doors", body: "Opening a door creaks, and an open door gets noticed. Closing it quietly takes extra time — do it while he’s far away." },
  { icon: <Tv className="h-5 w-5" />, title: "TV & radio", body: "The TV drowns out noise near it — boost it for a wider shield. The radio is a lure: Mr. Harlan will go switch it off." },
  { icon: <Eye className="h-5 w-5" />, title: "Hide & CASE", body: "Hide in the closet or wardrobe, then hold CASE (C) for 0.25× slow motion and a 6-second forecast of his route. He searches any spot he saw you enter." },
];

export function HowTo({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 anim-fade-in" onPointerDown={onClose}>
      <div className="panel anim-pop max-h-full w-full max-w-[760px] overflow-y-auto rounded-3xl p-5" onPointerDown={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <div className="font-display text-xl font-semibold uppercase tracking-[0.18em] text-brass-lt">How to play</div>
          <button onPointerDown={(e) => { e.stopPropagation(); onClose(); }} className="btn-ghost pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <p className="mb-3 text-[13px] text-bone/70">Take the <span className="text-brass-lt">Heirloom Brass Clock</span> from the study and leave through the garden gate without being caught.</p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {HOW.map((h) => (
            <div key={h.title} className="flex gap-3 rounded-2xl border border-bone/10 bg-black/25 p-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brass/40 bg-brass/10 text-brass-lt">{h.icon}</div>
              <div>
                <div className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-bone">{h.title}</div>
                <div className="text-[12px] leading-snug text-bone/65">{h.body}</div>
              </div>
            </div>
          ))}
        </div>
        <button onPointerDown={onClose} className="btn-brass pointer-events-auto mt-4 w-full rounded-xl py-2.5 font-display text-[15px] font-semibold tracking-[0.2em]">GOT IT</button>
      </div>
    </div>
  );
}

export function Title({ s }: { s: HudState }) {
  const [how, setHow] = useState(false);
  if (s.phase !== "title") return null;
  return (
    <>
      <div className="fixed inset-0 z-20 anim-fade-in" style={{ background: "linear-gradient(90deg, rgba(5,6,9,0.92) 0%, rgba(5,6,9,0.62) 36%, rgba(5,6,9,0) 66%), radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />
      <div className="fixed inset-0 z-30 flex items-center" style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
        <div className="flex max-h-full w-full max-w-[560px] flex-col justify-center gap-[clamp(8px,2.2vh,22px)] px-[clamp(20px,5vw,64px)] py-3 anim-fade-up">
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <span className="font-display text-[11px] font-medium uppercase tracking-[0.42em] text-brass">Stealth · Heist</span>
          </div>
          <h1 className="font-display font-bold uppercase leading-[0.92] tracking-[0.14em] text-[clamp(34px,11vh,84px)]">
            <span className="text-bone">Hush</span><br /><span className="brass-text">Haul</span>
          </h1>
          <p className="hidden max-w-sm text-[14px] leading-snug text-bone/70 [@media(min-height:420px)]:block">Quiet hands. Cold nights. One clean exit.</p>
          <div className="panel max-w-[380px] rounded-2xl p-3.5 [@media(max-height:480px)]:max-w-[330px] [@media(max-height:480px)]:p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-display text-[11px] font-medium tracking-[0.28em] text-brass">MISSION 01</span>
              <span className="rounded-full border border-brass/40 px-2 py-0.5 text-[9.5px] font-medium tracking-[0.18em] text-bone/60">NIGHT · SUBURBS</span>
            </div>
            <div className="mt-0.5 font-display text-[22px] font-semibold uppercase tracking-[0.06em] [@media(max-height:480px)]:text-[17px]">The Maple Bungalow</div>
            <div className="mt-1.5 flex items-start gap-2 text-[12px] text-bone/70 [@media(max-height:480px)]:text-[11px]">
              <Gem className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" />
              <span>Steal the <span className="text-brass-lt">Heirloom Brass Clock</span> (~$1,500) from the study. One resident is home.</span>
            </div>
            <div className="mt-1 flex items-start gap-2 text-[12px] text-bone/70 [@media(max-height:480px)]:hidden">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" />
              <span>The study door is locked. Watch his route. Leave the way you came.</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onPointerDown={() => commands.start()} className="btn-brass pointer-events-auto flex items-center gap-2 rounded-xl px-6 py-3 font-display text-[16px] font-semibold tracking-[0.22em] [@media(max-height:480px)]:py-2.5">
              <Play className="h-4 w-4" fill="currentColor" /> START MISSION
            </button>
            <button onPointerDown={() => setHow(true)} className="btn-ghost pointer-events-auto rounded-xl px-5 py-3 font-display text-[14px] font-medium tracking-[0.2em] [@media(max-height:480px)]:py-2.5">HOW TO PLAY</button>
          </div>
        </div>
        <div className="absolute bottom-3 right-4 hidden text-[10px] tracking-[0.3em] text-bone/35 sm:block">PLAYABLE PREVIEW · M01</div>
      </div>
      {how && <HowTo onClose={() => setHow(false)} />}
    </>
  );
}

export function Pause({ s }: { s: HudState }) {
  const [how, setHow] = useState(false);
  if (s.phase !== "paused") return null;
  return (
    <>
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-4 anim-fade-in" style={{ backdropFilter: "blur(4px)" }}>
        <div className="panel-solid anim-pop w-full max-w-[400px] rounded-3xl p-4">
          <div className="mb-1 flex items-center gap-2"><LogoMark size={20} /><Wordmark className="text-[12px]" /></div>
          <div className="font-display text-[26px] font-semibold uppercase tracking-[0.2em] text-brass-lt">Paused</div>
          <div className="mb-3 text-[12px] text-bone/55">M01 · The Maple Bungalow · {s.timeStr}</div>
          <div className="flex flex-col gap-2">
            <button onPointerDown={() => commands.resume()} className="btn-brass pointer-events-auto flex items-center justify-center gap-2 rounded-xl py-3 font-display text-[15px] font-semibold tracking-[0.22em]"><Play className="h-4 w-4" fill="currentColor" /> RESUME</button>
            <div className="grid grid-cols-2 gap-2">
              <button onPointerDown={() => commands.restart()} className="btn-ghost pointer-events-auto flex items-center justify-center gap-2 rounded-xl py-2.5 font-display text-[12.5px] tracking-[0.16em]"><RotateCcw className="h-4 w-4" /> RESTART</button>
              <button onPointerDown={() => commands.toggleSound()} className="btn-ghost pointer-events-auto flex items-center justify-center gap-2 rounded-xl py-2.5 font-display text-[12.5px] tracking-[0.16em]">
                {s.soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />} SOUND {s.soundOn ? "ON" : "OFF"}
              </button>
              <button onPointerDown={() => setHow(true)} className="btn-ghost pointer-events-auto rounded-xl py-2.5 font-display text-[12.5px] tracking-[0.16em]">HOW TO PLAY</button>
              <button onPointerDown={() => commands.quit()} className="btn-ghost pointer-events-auto flex items-center justify-center gap-2 rounded-xl py-2.5 font-display text-[12.5px] tracking-[0.16em]"><Home className="h-4 w-4" /> MAIN MENU</button>
            </div>
          </div>
        </div>
      </div>
      {how && <HowTo onClose={() => setHow(false)} />}
    </>
  );
}

export function Caught({ s }: { s: HudState }) {
  if (s.phase !== "caught" || !s.caught) return null;
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 anim-fade-in" style={{ background: "radial-gradient(ellipse at center, rgba(60,8,8,0.45) 0%, rgba(8,4,4,0.88) 85%)" }}>
      <div className="panel-solid anim-pop max-h-full w-full max-w-[520px] overflow-y-auto rounded-3xl p-4" style={{ borderColor: "rgba(217,80,63,0.5)" }}>
        <div className="font-display text-[11px] font-medium tracking-[0.34em] text-alarm">MISSION FAILED</div>
        <div className="font-display text-[clamp(30px,8vh,46px)] font-bold uppercase leading-none tracking-[0.1em] text-bone">Caught</div>
        <div className="mt-3 rounded-xl border border-alarm/30 bg-alarm/10 px-3 py-2.5">
          <div className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-alarm">{s.caught.title}</div>
          <div className="mt-1 text-[13px] leading-snug text-bone/90">{s.caught.reason}</div>
        </div>
        <div className="mt-2 flex items-start gap-2 text-[12px] leading-snug text-bone/65">
          <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" /> <span><span className="text-brass-lt">Tip: </span>{s.caught.tip}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onPointerDown={() => commands.restart()} className="btn-brass pointer-events-auto flex items-center justify-center gap-2 rounded-xl py-3 font-display text-[14px] font-semibold tracking-[0.2em]"><RotateCcw className="h-4 w-4" /> TRY AGAIN</button>
          <button onPointerDown={() => commands.quit()} className="btn-ghost pointer-events-auto flex items-center justify-center gap-2 rounded-xl py-3 font-display text-[14px] tracking-[0.2em]"><Home className="h-4 w-4" /> MAIN MENU</button>
        </div>
      </div>
    </div>
  );
}

const BADGE_ICON: Record<string, React.ReactNode> = {
  ghost: <Ghost className="h-5 w-5" />, silent: <Footprints className="h-5 w-5" />, haul: <Gem className="h-5 w-5" />,
  tidy: <DoorClosed className="h-5 w-5" />, swift: <Zap className="h-5 w-5" />,
};
function BadgeRow({ b }: { b: Badge }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border px-2.5 py-1.5 ${b.earned ? "border-brass/60 bg-brass/10" : "border-bone/10 bg-black/25 opacity-50"}`}>
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${b.earned ? "border-brass-lt bg-gradient-to-b from-brass-lt/30 to-brass-dk/30 text-brass-lt shadow-[0_0_14px_rgba(236,210,154,0.3)]" : "border-bone/20 text-bone/40"}`}>
        {BADGE_ICON[b.id] ?? <Award className="h-5 w-5" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[12.5px] font-semibold uppercase leading-tight tracking-[0.12em]">{b.name}</div>
        <div className="text-[10.5px] leading-tight text-bone/60">{b.desc}</div>
      </div>
      <div className={`font-display text-[9.5px] font-medium tracking-[0.18em] ${b.earned ? "text-brass-lt" : "text-bone/40"}`}>{b.earned ? "EARNED" : "LOCKED"}</div>
    </div>
  );
}

export function Complete({ s }: { s: HudState }) {
  if (s.phase !== "complete" || !s.result) return null;
  const r = s.result;
  const earned = r.badges.filter((b) => b.earned).length;
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto p-3 anim-fade-in" style={{ background: "radial-gradient(ellipse at center, rgba(20,24,30,0.7) 0%, rgba(5,6,9,0.94) 90%)" }}>
      <div className="panel-solid anim-pop my-auto grid w-full max-w-[780px] gap-4 rounded-3xl p-4 min-[640px]:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-display text-[10.5px] font-medium tracking-[0.3em] text-brass">M01 · THE MAPLE BUNGALOW</div>
              <div className="brass-text font-display text-[clamp(26px,7vh,40px)] font-bold uppercase leading-[0.95] tracking-[0.08em]">Mission<br />Complete</div>
            </div>
            <LogoMark size={38} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5 text-center">
            {[
              { k: "TIME", v: fmtTime(r.time), i: <Timer className="h-3 w-3" /> },
              { k: "LOOT", v: `${r.lootCount}/${r.lootTotal}`, i: <Gem className="h-3 w-3" /> },
              { k: "BADGES", v: `${earned}/${r.badges.length}`, i: <Award className="h-3 w-3" /> },
              { k: "TOTAL CASH", v: "$" + r.cash.toLocaleString("en-US"), i: <span className="font-display text-[11px]">$</span> },
            ].map((x) => (
              <div key={x.k} className="rounded-xl border border-bone/10 bg-black/30 px-1 py-1.5">
                <div className="flex items-center justify-center gap-1 text-[9px] font-medium tracking-[0.2em] text-brass">{x.i}{x.k}</div>
                <div className="font-display text-[19px] font-semibold leading-tight tabular-nums">{x.v}</div>
              </div>
            ))}
          </div>
          <div className="mt-1.5 text-[10.5px] leading-snug text-bone/50">Target recovered: Heirloom Brass Clock (${r.targetValue.toLocaleString("en-US")}){r.bonus > 0 ? ` · badge bonus +$${r.bonus}` : ""}</div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
            <button onPointerDown={() => commands.restart()} className="btn-brass pointer-events-auto flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[12.5px] font-semibold tracking-[0.14em]"><RotateCcw className="h-4 w-4" /> REPLAY</button>
            <button onPointerDown={() => commands.quit()} className="btn-ghost pointer-events-auto flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[12.5px] tracking-[0.14em]"><Home className="h-4 w-4" /> MAIN MENU</button>
          </div>
        </div>
        <div>
          <div className="mb-1.5 font-display text-[11.5px] font-semibold uppercase tracking-[0.26em] text-bone/70">Badges earned</div>
          <div className="flex flex-col gap-1.5">
            {r.badges.map((b) => <BadgeRow key={b.id} b={b} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
