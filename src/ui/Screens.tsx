import { useEffect, useRef, useState } from "react";
import {
  Award, Bell, BookOpen, ChevronRight, Coins, Crown, DoorClosed, Eye, Footprints, Gem, Ghost, Hand, Home, Lock, Map, MousePointerClick, Play, RotateCcw, Settings, ShoppingBag, Sparkles, Star, Timer,
  Trophy, Tv, Volume2, VolumeX, X, Zap,
} from "lucide-react";
import { commands, type Badge, type HudState } from "../game/store";
import { LogoMark, Wordmark } from "./Logo";
import { sfx } from "../game/audio";

const fmtTime = (t: number) => `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, "0")}`;

export function Loading({ s }: { s: HudState }) {
  const gone = s.phase !== "loading";
  const [studio, setStudio] = useState(true);
  useEffect(()=>{ if(!gone){ const t=setTimeout(()=>setStudio(false),900); return()=>clearTimeout(t);} },[gone]);
  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#07090d] transition-opacity duration-700 ${gone ? "pointer-events-none opacity-0" : "opacity-100"}`}>
      {studio ? (
        <div className="flex flex-col items-center gap-3 anim-fade-in">
          <div className="font-display text-[42px] font-black tracking-[0.18em] text-bone leading-none">HUSH</div>
          <div className="font-display text-[42px] font-black tracking-[0.18em] brass-text leading-none -mt-1">HAUL</div>
          <div className="mt-2 text-[10px] tracking-[0.36em] text-bone/40">STUDIOS</div>
          <div className="mt-4 h-[2px] w-24 overflow-hidden rounded-full bg-bone/10"><div className="h-full w-full origin-left bg-brass" style={{ animation: "shimmer 0.9s ease-out both" }} /></div>
        </div>
      ) : (
        <>
          <LogoMark size={64} />
          <Wordmark className="text-2xl" />
          <div className="relative h-[4px] w-56 overflow-hidden rounded-full bg-bone/10">
            <div className="absolute inset-y-0 w-1/3 rounded-full bg-brass" style={{ animation: "shimmer 1.2s linear infinite" }} />
          </div>
          <div className="text-[11px] tracking-[0.24em] text-bone/50">PREPARING THE MAPLE BUNGALOW…</div>
          <div className="text-[10px] tracking-[0.18em] text-bone/30">Tip: TV masks noise nearby — boost it!</div>
          <div className="absolute bottom-6 text-[10px] tracking-[0.2em] text-bone/25">HUSH HAUL MOBILE • v2.0 • PWA + APK</div>
        </>
      )}
    </div>
  );
}

const HOW: { icon: React.ReactNode; title: string; body: string }[] = [
  { icon: <MousePointerClick className="h-5 w-5" />, title: "Tap to move", body: "Tap destination to plot path. Drag left stick on mobile. Tap thief/marker to stop." },
  { icon: <Footprints className="h-5 w-5" />, title: "Sneak & Dash", body: "Sneak is quiet, Dash is fast but loud. Heavy loot makes it louder. On-screen buttons toggle." },
  { icon: <Hand className="h-5 w-5" />, title: "Interact", body: "Tap glowing objects — doors, loot, lock, hides, TV, radio. Thief walks over automatically." },
  { icon: <DoorClosed className="h-5 w-5" />, title: "Doors", body: "Doors creak when opened. Open doors get noticed. Close quietly while he's far." },
  { icon: <Tv className="h-5 w-5" />, title: "TV & radio", body: "TV masks noise nearby — boost it! Radio lures Mr. Harlan away." },
  { icon: <Eye className="h-5 w-5" />, title: "Hide & CASE", body: "Hide in closet/wardrobe, hold CASE for 0.25× slow-mo + 6-sec forecast." },
];

export function HowTo({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-4 anim-fade-in backdrop-blur-sm" onPointerDown={onClose} style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
      <div className="panel anim-pop flex max-h-[88vh] w-full max-w-[760px] flex-col overflow-hidden rounded-[20px] sm:rounded-[24px]" onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between border-b border-bone/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brass/15 border border-brass/25 text-brass"><BookOpen className="h-4 w-4" /></div>
            <div>
              <div className="font-display text-[13px] font-semibold tracking-[0.14em] text-bone">HOW TO PLAY</div>
              <div className="text-[11px] tracking-[0.08em] text-bone/50">60s briefing • Tap to move • Sneak or Dash</div>
            </div>
          </div>
          <button onPointerDown={(e) => { e.stopPropagation(); onClose(); }} className="btn-ghost pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full text-bone/60 hover:text-bone" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto scrollbar-none p-3 sm:p-4">
          <p className="mb-3 rounded-xl bg-brass/10 border border-brass/15 px-3 py-2 text-center text-[12px] leading-snug text-bone/80">Steal the <span className="font-semibold text-brass-lt">Heirloom Brass Clock</span> and escape via garden gate. Avoid Mr. Harlan.</p>
          <div className="grid gap-2 sm:grid-cols-2 landscape:grid-cols-3">
            {HOW.map((h) => (
              <div key={h.title} className="flex gap-3 rounded-2xl border border-bone/10 bg-black/25 p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brass/30 bg-brass/10 text-brass-lt">{h.icon}</div>
                <div className="min-w-0">
                  <div className="font-display text-[12px] font-semibold tracking-[0.1em] text-bone">{h.title}</div>
                  <div className="mt-0.5 text-[11px] leading-snug text-bone/60">{h.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="shrink-0 border-t border-bone/10 p-3 sm:p-4">
          <button onPointerDown={onClose} className="btn-brass pointer-events-auto w-full rounded-xl py-3 font-display text-[13px] font-bold tracking-[0.16em]">GOT IT — START HEIST</button>
        </div>
      </div>
    </div>
  );
}

// ── Mobile Home — landscape-first, no scroll, balanced — ──
type HomeView = "home" | "stages" | "shop" | "settings";

const STAGES = [
  { id: 1, title: "Maple Bungalow", sub: "M01 • Suburbs • Night", diff: "TEACH", loot: "$1,500", stars: 3, earned: 0, unlocked: true, icon: <Home className="h-5 w-5" />, color: "from-emerald-500/20 to-emerald-900/30" },
  { id: 2, title: "Lakeside Villa", sub: "M02 • Lake • Rain", diff: "TRICKY", loot: "$2,400", stars: 3, earned: 0, unlocked: false, icon: <Map className="h-5 w-5" />, color: "from-sky-500/15 to-slate-800/30" },
  { id: 3, title: "Highrise Penthouse", sub: "M03 • City • Dawn", diff: "HARD", loot: "$4,200", stars: 3, earned: 0, unlocked: false, icon: <Crown className="h-5 w-5" />, color: "from-amber-500/15 to-orange-900/20" },
];

function TopBar({ coins, gems }: { coins: number; gems: number }) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <div className="flex items-center gap-1.5 rounded-full border border-bone/10 bg-black/40 px-2 py-1 sm:px-2.5 sm:py-1.5 backdrop-blur">
        <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-600 text-[#1a1205]"><Coins className="h-3 w-3 sm:h-3.5 sm:w-3.5" /></div>
        <span className="font-display text-[11px] sm:text-[13px] font-semibold tabular-nums text-bone min-w-[28px] text-center">{coins.toLocaleString()}</span>
        <button aria-label="Buy coins" onPointerDown={()=>{ sfx.click(); if(navigator.vibrate) navigator.vibrate(10); }} className="pointer-events-auto flex h-5 w-5 items-center justify-center rounded-full bg-bone/10 text-bone/60 text-[11px] hover:bg-bone/15 active:scale-90 transition">+</button>
      </div>
      <div className="flex items-center gap-1.5 rounded-full border border-bone/10 bg-black/40 px-2 py-1 sm:px-2.5 sm:py-1.5 backdrop-blur">
        <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-gradient-to-b from-sky-300 to-violet-600 text-white"><Gem className="h-3 w-3 sm:h-3.5 sm:w-3.5" /></div>
        <span className="font-display text-[11px] sm:text-[13px] font-semibold tabular-nums text-bone min-w-[20px] text-center">{gems}</span>
        <button aria-label="Buy gems" onPointerDown={()=>{ sfx.click(); if(navigator.vibrate) navigator.vibrate(10); }} className="pointer-events-auto flex h-5 w-5 items-center justify-center rounded-full bg-bone/10 text-bone/60 text-[11px] hover:bg-bone/15 active:scale-90 transition">+</button>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-brass/20 bg-brass/10 px-2.5 py-1">
        <Trophy className="h-3 w-3 text-brass" /><span className="font-display text-[10px] font-semibold tracking-[0.14em] text-brass-lt">LVL 4</span>
      </div>
      <div className="hidden sm:flex items-center gap-1 rounded-full border border-bone/10 bg-black/30 px-2 py-1 text-[10px] tracking-[0.12em] text-bone/40">
        <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> ONLINE
      </div>
    </div>
  );
}

function BottomNav({ active, onChange }: { active: HomeView; onChange:(v:HomeView)=>void }) {
  const tabs: { id: HomeView; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: "home", label: "HOME", icon: <Home className="h-4 w-4 sm:h-5 sm:w-5" /> },
    { id: "stages", label: "STAGES", icon: <Map className="h-4 w-4 sm:h-5 sm:w-5" />, badge: "3" },
    { id: "shop", label: "SHOP", icon: <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />, badge: "NEW" },
    { id: "settings", label: "SETTINGS", icon: <Settings className="h-4 w-4 sm:h-5 sm:w-5" /> },
  ];
  return (
    <nav aria-label="Primary" className="pointer-events-auto mx-auto flex w-full max-w-[520px] landscape:max-w-[560px] items-center justify-around gap-1 rounded-[16px] sm:rounded-[20px] border border-bone/10 bg-black/55 p-1 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
      {tabs.map((t)=> {
        const isActive = active===t.id;
        return (
        <button key={t.id} aria-current={isActive? "page": undefined} onPointerDown={()=>{ sfx.click(); if(typeof navigator!== "undefined" && (navigator as any).vibrate) (navigator as any).vibrate(10); onChange(t.id); }} className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[12px] sm:rounded-[14px] py-1.5 sm:py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass transition ${isActive ? "bg-brass text-[#1a1205] shadow" : "text-bone/55 hover:bg-bone/5 hover:text-bone/85"}`}>
          <span className="relative flex items-center justify-center">{t.icon}{t.badge && <span className="absolute -right-2.5 -top-1 rounded-full bg-alarm px-1 py-0.5 text-[7px] font-bold leading-none text-white border border-white/20 min-w-[14px] text-center">{t.badge}</span>}</span>
          <span className="font-display text-[8px] sm:text-[9px] font-medium tracking-[0.14em] leading-none">{t.label}</span>
        </button>
      )})}
    </nav>
  );
}

function HomeViewContent({ onStages, onHow, onPlay }: { onStages: () => void; onHow: () => void; onPlay: () => void }) {
  const playRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { playRef.current?.focus(); }, []);
  const uiClick = ()=>{ sfx.click(); if(typeof navigator!== "undefined" && (navigator as any).vibrate) (navigator as any).vibrate(12); };
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-2.5 sm:gap-3 anim-fade-up landscape:max-w-[860px] landscape:flex-row landscape:gap-3 landscape:items-stretch landscape:min-h-0">
      {/* LEFT: hero + PLAY — primary column */}
      <div className="flex flex-1 flex-col gap-2 sm:gap-3 landscape:min-w-0 landscape:flex-[1.15]">
        <div className="panel rounded-[20px] sm:rounded-[24px] p-3.5 sm:p-5 landscape:p-4 landscape:py-3.5 flex flex-col gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <LogoMark size={40} />
            <div className="min-w-0">
              <div className="font-display text-[10px] sm:text-[11px] font-medium tracking-[0.32em] text-brass">STEALTH • HEIST • MOBILE</div>
              <h1 className="font-display text-[36px] sm:text-[44px] landscape:text-[40px] font-bold leading-none tracking-[0.08em] truncate"><span className="text-bone">HUSH</span> <span className="brass-text">HAUL</span></h1>
            </div>
          </div>
          <p className="text-[12px] sm:text-[13px] leading-snug text-bone/65 landscape:text-[12px]">Quiet hands. Cold nights. One clean exit.</p>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.12em] text-emerald-300 border border-emerald-500/20">M01 • READY</span>
            <span className="inline-flex items-center rounded-full bg-bone/5 px-2.5 py-1 text-[10px] sm:text-[11px] font-medium tracking-[0.1em] text-bone/60 border border-bone/10">NIGHT • SUBURBS • 3★</span>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-brass/10 px-2.5 py-1 text-[10px] sm:text-[11px] font-medium tracking-[0.08em] text-brass-lt border border-brass/20"><Gem className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> HEIRLOOM CLOCK • $1,500</span>
          </div>
        </div>
        <button ref={playRef} onPointerDown={()=>{ uiClick(); onPlay(); }} className="btn-brass pointer-events-auto group relative flex w-full items-center justify-center gap-2.5 sm:gap-3 rounded-[16px] sm:rounded-[20px] py-3.5 sm:py-5 landscape:py-4 font-display text-[16px] sm:text-[18px] landscape:text-[16px] font-bold tracking-[0.18em] shadow-[0_12px_30px_rgba(0,0,0,0.45)] active:scale-[0.98] transition-transform">
          <span className="absolute inset-0 rounded-[16px] sm:rounded-[20px] bg-white/0 group-hover:bg-white/5 transition" />
          <Play className="h-5 w-5 sm:h-6 sm:w-6" fill="currentColor" /> PLAY
          <span className="absolute -right-1 -top-1 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-bone text-[9px] sm:text-[10px] font-bold text-[#1a1205] border border-brass/30 shadow">▶</span>
        </button>
        <div className="-mt-0.5 text-center font-display text-[10px] sm:text-[11px] font-medium tracking-[0.12em] text-bone/40">M01 MAPLE BUNGALOW • TAP TO INFILTRATE</div>
        <button onPointerDown={()=>{uiClick(); onHow();}} className="pointer-events-auto mx-auto inline-flex items-center gap-1.5 rounded-full border border-bone/10 bg-black/20 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-bone/60 hover:bg-bone/5 hover:text-bone/80 hover:border-bone/20 active:scale-95 transition">
          <BookOpen className="h-3.5 w-3.5" /> HOW TO PLAY <span className="text-bone/30">• 60s</span>
        </button>
      </div>
      {/* RIGHT: contextual promos — compact, no nav duplication */}
      <div className="flex flex-1 flex-col gap-2 sm:gap-2.5 landscape:max-w-[320px] landscape:justify-center">
        <div className="panel flex items-center gap-2.5 sm:gap-3 rounded-2xl p-2.5 sm:p-3 border-brass/20 bg-gradient-to-br from-amber-500/10 to-orange-600/10 hover:border-brass/30 transition-colors">
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow"><Crown className="h-4 w-4 sm:h-5 sm:w-5" /></div>
          <div className="min-w-0 flex-1"><div className="font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.08em] text-bone">DAILY HEIST</div><div className="text-[11px] leading-none text-bone/55">+200 coins today</div></div>
          <ChevronRight className="h-4 w-4 shrink-0 text-bone/30" />
        </div>
        <div className="panel rounded-2xl p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] text-bone/40"><Trophy className="h-3 w-3 text-brass" /> FEATURED STAGE</div>
          <div className="mt-2 flex items-center gap-2.5 sm:gap-3">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/20 text-emerald-300"><Home className="h-5 w-5 sm:h-6 sm:w-6" /></div>
            <div className="min-w-0 flex-1"><div className="font-display text-[12px] sm:text-[13px] font-semibold leading-none text-bone truncate">Maple Bungalow</div><div className="text-[11px] leading-none text-bone/50 mt-0.5">Night • Suburbs • 3★</div></div>
            <button onPointerDown={()=>{uiClick(); onStages();}} className="pointer-events-auto shrink-0 rounded-full bg-bone/10 px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] text-bone hover:bg-bone/15 active:scale-95 transition">VIEW</button>
          </div>
        </div>
        <div className="panel flex items-center gap-2.5 sm:gap-3 rounded-2xl p-2.5 sm:p-3 opacity-90 hover:opacity-100 transition-opacity">
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow"><ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" /></div>
          <div className="min-w-0 flex-1"><div className="font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.08em] text-bone">SHOP</div><div className="text-[11px] leading-none text-bone/55">Skins & tools</div></div>
          <span className="shrink-0 rounded-full bg-alarm px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-white border border-white/10">NEW</span>
        </div>
      </div>
    </div>
  );
}

function StagesView({ onBack, onPlay }: { onBack: () => void; onPlay: (id:number)=>void }) {
  return (
    <div className="panel-solid w-full max-w-[640px] landscape:max-w-[760px] rounded-[20px] sm:rounded-[24px] p-3 sm:p-4 anim-pop flex flex-col max-h-[calc(100dvh-120px)] landscape:max-h-[calc(100dvh-80px)] overflow-hidden">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brass/10 border border-brass/20 text-brass"><Map className="h-4 w-4" /></div>
          <h2 className="font-display text-[15px] sm:text-[18px] font-semibold tracking-[0.12em] text-bone truncate">STAGES</h2>
          <span className="hidden sm:inline-flex rounded-full bg-bone/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-bone/60 border border-bone/10">3 MAPS</span>
          <span className="sm:hidden rounded-full bg-bone/10 px-1.5 py-0.5 text-[10px] font-medium text-bone/60">3</span>
        </div>
        <button onPointerDown={onBack} className="btn-ghost pointer-events-auto shrink-0 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.1em]">BACK</button>
      </div>
      <div className="mt-3 grid gap-2 sm:gap-3 overflow-y-auto scrollbar-none pr-0.5 -mr-0.5 flex-1 min-h-0">
        {STAGES.map((st) => (
          <div key={st.id} className={`relative overflow-hidden rounded-2xl border p-3 sm:p-4 flex gap-3 sm:gap-4 items-center ${st.unlocked ? "bg-black/20 border-brass/20" : "bg-black/30 border-bone/10 opacity-60"}`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${st.color} pointer-events-none`} />
            <div className={`relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border ${st.unlocked ? "bg-black/30 border-brass/20 text-brass-lt" : "bg-black/40 border-bone/10 text-bone/40"}`}>{st.icon}</div>
            <div className="relative min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="font-display text-[12px] sm:text-[13px] font-semibold tracking-[0.08em] text-bone truncate">{st.title}</span>
                <span className={`inline-flex rounded-full px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[9px] font-bold tracking-[0.12em] border ${st.unlocked ? "border-emerald-500/30 text-emerald-300 bg-emerald-500/10" : "border-bone/10 text-bone/40"}`}>{st.diff}</span>
                {st.id===1 && <span className="ml-auto hidden sm:inline text-[11px] font-medium text-bone/50">★ {st.stars}/3</span>}
              </div>
              <div className="text-[11px] leading-none text-bone/55 mt-0.5 truncate">{st.sub} • Loot {st.loot}</div>
              <div className="mt-1.5 flex items-center gap-1">
                {[1,2,3].map(i=> <Star key={i} className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${i<=st.earned ? "fill-amber-400 text-amber-400" : "text-bone/15"}`} />)}
                <span className="ml-1.5 text-[10px] font-medium text-bone/40">{st.unlocked ? `${st.earned}/3` : "Locked"}</span>
              </div>
            </div>
            <div className="relative flex shrink-0 flex-col items-end justify-center gap-1">
              {st.unlocked ? (
                <button onPointerDown={()=>onPlay(st.id)} className="btn-brass pointer-events-auto inline-flex items-center gap-1.5 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 font-display text-[11px] sm:text-[12px] font-bold tracking-[0.1em]"><Play className="h-3 w-3 sm:h-3.5 sm:w-3.5" fill="currentColor" /> PLAY</button>
              ) : (
                <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-bone/5 border border-bone/10 text-bone/30"><Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4" /></div>
              )}
              {!st.unlocked && <span className="hidden sm:block text-[10px] font-medium tracking-[0.08em] text-bone/30">SOON</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 sm:mt-3 shrink-0 flex items-center justify-center gap-1.5 rounded-xl bg-bone/5 border border-bone/10 px-2 py-2 text-center text-[10px] sm:text-[11px] font-medium text-bone/50">
        <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" /> <span className="truncate">Earn stars in M01 to unlock M02 • M03 needs 6 stars</span>
      </div>
    </div>
  );
}

function SettingsView({ s, onBack }: { s: HudState; onBack: () => void }) {
  const [haptics, setHaptics] = useState(true);
  const [graphics, setGraphics] = useState<"low"|"med"|"high">("high");
  return (
    <div className="panel-solid w-full max-w-[560px] landscape:max-w-[760px] rounded-[20px] sm:rounded-[24px] p-3 sm:p-4 anim-pop flex flex-col max-h-[calc(100dvh-120px)] landscape:max-h-[calc(100dvh-80px)] overflow-hidden">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brass/10 border border-brass/20 text-brass"><Settings className="h-4 w-4" /></div>
          <h2 className="font-display text-[15px] sm:text-[18px] font-semibold tracking-[0.12em] text-bone">SETTINGS</h2>
        </div>
        <button onPointerDown={onBack} className="btn-ghost pointer-events-auto shrink-0 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.1em]">BACK</button>
      </div>

      <div className="mt-3 grid gap-2.5 sm:gap-3 overflow-y-auto scrollbar-none pr-0.5 -mr-0.5 flex-1 min-h-0 landscape:grid-cols-2 landscape:items-start">
        <div className="rounded-2xl border border-bone/10 bg-black/20 p-3">
          <div className="flex items-center gap-1.5 font-display text-[10px] font-semibold tracking-[0.14em] text-bone/50 mb-2"><Volume2 className="h-3 w-3" /> AUDIO</div>
          <div className="flex items-center justify-between gap-2 py-2 border-b border-bone/5 last:border-0">
            <span className="flex items-center gap-2 text-[13px] font-medium text-bone"><Volume2 className="h-4 w-4 text-bone/50" /> Sound FX</span>
            <button onPointerDown={()=>commands.toggleSound()} aria-pressed={s.soundOn} className={`pointer-events-auto relative flex h-6 w-11 items-center rounded-full border p-0.5 transition ${s.soundOn ? "bg-brass border-brass" : "bg-bone/10 border-bone/15"}`}>
              <span className={`h-5 w-5 rounded-full bg-white shadow transition ${s.soundOn ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 py-2 border-b border-bone/5 last:border-0">
            <span className="flex items-center gap-2 text-[13px] font-medium text-bone"><Bell className="h-4 w-4 text-bone/50" /> Music</span>
            <button aria-pressed="true" className="pointer-events-auto relative flex h-6 w-11 items-center rounded-full bg-brass border-brass p-0.5"><span className="h-5 w-5 rounded-full bg-white shadow translate-x-5" /></button>
          </div>
          <div className="flex items-center justify-between gap-2 py-2">
            <span className="flex items-center gap-2 text-[13px] font-medium text-bone"><Sparkles className="h-4 w-4 text-bone/50" /> Haptics</span>
            <button onPointerDown={()=>setHaptics(!haptics)} aria-pressed={haptics} className={`pointer-events-auto relative flex h-6 w-11 items-center rounded-full border p-0.5 transition ${haptics ? "bg-brass border-brass" : "bg-bone/10 border-bone/15"}`}>
              <span className={`h-5 w-5 rounded-full bg-white shadow transition ${haptics ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-bone/10 bg-black/20 p-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5 font-display text-[10px] font-semibold tracking-[0.14em] text-bone/50"><Tv className="h-3 w-3" /> DISPLAY</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-bone">Graphics</span>
            <div className="flex gap-1 rounded-full bg-black/30 p-1 border border-bone/10">
              {(["low","med","high"] as const).map(k=>(
                <button key={k} onPointerDown={()=>setGraphics(k)} className={`pointer-events-auto rounded-full px-2.5 sm:px-3 py-1 text-[11px] font-semibold tracking-[0.08em] transition ${graphics===k ? "bg-brass text-[#1a1205] shadow" : "text-bone/60 hover:text-bone/80"}`}>{k.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <div className="text-[11px] leading-snug text-bone/40">High keeps 60fps with shadows & glow. Low saves battery.</div>
          <div className="mt-1 rounded-xl border border-bone/10 bg-black/20 p-2.5 flex items-center justify-between gap-2">
            <div><div className="font-display text-[11px] font-semibold tracking-[0.08em] text-bone">CONTROLS</div><div className="text-[11px] leading-none text-bone/50 mt-0.5">Left stick + CASE • Right tap</div></div>
            <span className="shrink-0 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 text-[10px] font-bold tracking-[0.08em] text-emerald-300">MOBILE</span>
          </div>
        </div>

        <div className="landscape:col-span-2 flex gap-2 pt-0.5">
          <button onPointerDown={onBack} className="btn-brass pointer-events-auto flex-1 rounded-xl py-2.5 sm:py-3 font-display text-[12px] sm:text-[13px] font-bold tracking-[0.12em]">SAVE</button>
          <button onPointerDown={()=>{ if(confirm("Reset progress?")) location.reload(); }} className="btn-ghost pointer-events-auto rounded-xl px-4 py-2.5 sm:py-3 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.08em]">RESET</button>
        </div>
        <div className="landscape:col-span-2 text-center font-display text-[10px] tracking-[0.14em] text-bone/25">HUSH HAUL MOBILE • v2.0 • Build 8d37dae</div>
      </div>
    </div>
  );
}

function ShopView({ onBack }: { onBack: () => void }) {
  return (
    <div className="panel-solid w-full max-w-[560px] landscape:max-w-[720px] rounded-[20px] sm:rounded-[24px] p-3 sm:p-4 anim-pop flex flex-col max-h-[calc(100dvh-120px)] landscape:max-h-[calc(100dvh-80px)] overflow-hidden">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brass/10 border border-brass/20 text-brass"><ShoppingBag className="h-4 w-4" /></div>
          <h2 className="font-display text-[15px] sm:text-[18px] font-semibold tracking-[0.12em] text-bone">SHOP</h2>
          <span className="rounded-full bg-alarm px-1.5 sm:px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-white border border-white/10">NEW</span>
        </div>
        <button onPointerDown={onBack} className="btn-ghost pointer-events-auto shrink-0 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.1em]">BACK</button>
      </div>
      <div className="mt-3 grid gap-3 overflow-y-auto scrollbar-none pr-0.5 -mr-0.5 flex-1 min-h-0">
        <div className="rounded-2xl border border-brass/20 bg-gradient-to-br from-amber-500/10 to-orange-600/10 p-3 sm:p-4 flex gap-3 items-center">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow"><Crown className="h-5 w-5 sm:h-6 sm:w-6" /></div>
          <div className="min-w-0 flex-1"><div className="font-display text-[12px] sm:text-[13px] font-semibold tracking-[0.06em] text-bone">Daily Heist Pass</div><div className="text-[11px] leading-none text-bone/60 mt-0.5">+200 coins • 7-day streak</div></div>
          <span className="shrink-0 rounded-full bg-emerald-500 text-white px-2 sm:px-2.5 py-1 text-[10px] font-bold tracking-[0.08em]">FREE</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 landscape:grid-cols-4">
          {[
            {n:"Shadow Suit", p:"800", c:"from-slate-700 to-slate-900", d:"-15% noise"},
            {n:"Silent Soles", p:"500", c:"from-violet-600 to-fuchsia-700", d:"Dash quieter"},
            {n:"Brass Kit", p:"1200", c:"from-amber-600 to-orange-700", d:"+1 loot slot"},
            {n:"Night Vision", p:"2000", c:"from-emerald-700 to-teal-800", d:"FOV +10°"},
          ].map(x=> (
            <div key={x.n} className="rounded-2xl border border-bone/10 bg-black/20 p-2.5 sm:p-3 flex flex-col gap-2">
              <div className={`h-14 sm:h-16 rounded-xl bg-gradient-to-br ${x.c} flex items-center justify-center text-white/80`}><ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6" /></div>
              <div><div className="font-display text-[11px] sm:text-[12px] font-semibold leading-none tracking-[0.04em] text-bone truncate">{x.n}</div><div className="text-[11px] leading-none text-bone/50 mt-1">{x.d}</div></div>
              <div className="mt-auto flex items-center gap-1 text-[11px] font-semibold tabular-nums text-bone"><Coins className="h-3 w-3 text-amber-400 shrink-0" /> {x.p}</div>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-bone/5 border border-bone/10 px-2 py-2 text-center text-[10px] sm:text-[11px] font-medium text-bone/40">Preview UI — add item = one object • Hooks to Supabase + Vercel</div>
      </div>
    </div>
  );
}

export function Title({ s }: { s: HudState }) {
  const [how, setHow] = useState(false);
  const [view, setView] = useState<HomeView>("home");
  if (s.phase !== "title") return null;

  const onPlay = (id?: number) => {
    if (id && id !== 1) {
      setView("stages");
      return;
    }
    commands.start();
  };

  return (
    <>
      {/* backdrop */}
      <div className="fixed inset-0 z-20 anim-fade-in" style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(200,161,90,0.12) 0%, transparent 50%), linear-gradient(180deg, rgba(7,9,13,0.96) 0%, rgba(7,9,13,0.55) 40%, rgba(7,9,13,0.92) 100%), radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />

      {/* safe-area + anchors: top bar + centered content + bottom nav — no vertical scroll on landscape */}
      <div className="fixed inset-0 z-30 flex flex-col overflow-hidden" style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
        {/* top bar */}
        <header className="flex shrink-0 items-center justify-between gap-2 px-2.5 py-2 sm:px-4 sm:py-2.5 landscape:px-3 landscape:py-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <LogoMark size={28} />
            <span className="hidden sm:inline font-display text-[10px] font-semibold tracking-[0.28em] text-brass">HUSH HAUL MOBILE</span>
          </div>
          <TopBar coins={1240} gems={42} />
          <button onPointerDown={() => setView("settings")} className="btn-icon pointer-events-auto h-8 w-8 sm:h-9 sm:w-9 shrink-0 border-bone/10 bg-black/30 text-bone/70 hover:text-bone backdrop-blur" aria-label="Settings"><Settings className="h-4 w-4" /></button>
        </header>

        {/* center — no scroll for home; scroll only for modals if needed */}
        <main className="flex flex-1 items-center justify-center min-h-0 p-2 sm:p-3 landscape:p-2 landscape:py-1 overflow-hidden">
          <div className="flex h-full max-h-[calc(100dvh-120px)] sm:max-h-[calc(100dvh-140px)] landscape:max-h-[calc(100dvh-80px)] w-full items-center justify-center overflow-hidden">
            {view === "home" && <HomeViewContent onStages={()=>setView("stages")} onHow={()=>setHow(true)} onPlay={()=>onPlay(1)} />}
            {view === "stages" && <StagesView onBack={()=>setView("home")} onPlay={onPlay} />}
            {view === "shop" && <ShopView onBack={()=>setView("home")} />}
            {view === "settings" && <SettingsView s={s} onBack={()=>setView("home")} />}
          </div>
        </main>

        {/* bottom nav — thumb zone */}
        <footer className="flex shrink-0 flex-col items-center gap-1 px-2.5 pb-[calc(env(safe-area-inset-bottom)+8px)] sm:px-4 landscape:px-3 landscape:pb-[calc(env(safe-area-inset-bottom)+4px)] landscape:pt-0.5">
          <BottomNav active={view} onChange={setView} />
          <div className="hidden sm:flex items-center justify-center gap-2 font-display text-[10px] font-medium tracking-[0.14em] text-bone/20">
            <span>TAP PLAY • DRAG STICK • HOLD CASE</span><span>•</span><span>PWA + APK • v2 PREMIUM</span>
          </div>
          <div className="sm:hidden font-display text-[9px] tracking-[0.14em] text-bone/20">PWA + APK • v2 PREMIUM</div>
        </footer>
      </div>

      {how && <HowTo onClose={() => setHow(false)} />}
      <div className="rotate-hint fixed inset-0 z-[60] flex-col items-center justify-center gap-3 bg-[#07090d]/90 p-6 text-center backdrop-blur-md pointer-events-none">
        <div className="panel rounded-2xl p-4 max-w-[320px]">
          <div className="font-display text-[13px] font-semibold tracking-[0.16em] text-brass-lt">ROTATE YOUR DEVICE</div>
          <div className="mt-1.5 text-[12px] leading-snug text-bone/60">HUSH HAUL is built for <span className="font-semibold text-bone/90">landscape</span> — like PUBG & COD Mobile.<br/>Turn your phone sideways.</div>
          <div className="mt-3 text-[18px] text-brass">↻</div>
        </div>
      </div>
    </>
  );
}

export function Pause({ s }: { s: HudState }) {
  const [how, setHow] = useState(false);
  if (s.phase !== "paused") return null;
  return (
    <>
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-3 sm:p-4 anim-fade-in backdrop-blur-[4px]" style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
        <div className="panel-solid anim-pop w-full max-w-[400px] landscape:max-w-[380px] rounded-[20px] sm:rounded-3xl p-3.5 sm:p-4 flex flex-col gap-3 max-h-[calc(100dvh-32px)] overflow-y-auto scrollbar-none">
          <div className="flex items-center gap-2">
            <LogoMark size={18} />
            <Wordmark className="text-[11px]" />
            <span className="ml-auto rounded-full bg-bone/10 px-2 py-0.5 font-display text-[10px] tracking-[0.12em] text-bone/50">PAUSED</span>
          </div>
          <div>
            <div className="font-display text-[22px] sm:text-[26px] font-semibold uppercase tracking-[0.16em] leading-none text-brass-lt">Paused</div>
            <div className="mt-1 text-[11px] sm:text-[12px] font-medium tracking-[0.06em] text-bone/55">M01 · The Maple Bungalow · {s.timeStr}</div>
          </div>
          <div className="flex flex-col gap-2">
            <button onPointerDown={() => commands.resume()} className="btn-brass pointer-events-auto inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 font-display text-[14px] sm:text-[15px] font-bold tracking-[0.16em]"> <Play className="h-4 w-4" fill="currentColor" /> RESUME</button>
            <div className="grid grid-cols-2 gap-2">
              <button onPointerDown={() => commands.restart()} className="btn-ghost pointer-events-auto inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.08em]"><RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> RESTART</button>
              <button onPointerDown={() => commands.toggleSound()} className="btn-ghost pointer-events-auto inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.08em]">
                {s.soundOn ? <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" />} {s.soundOn ? "SOUND ON" : "SOUND OFF"}
              </button>
              <button onPointerDown={() => setHow(true)} className="btn-ghost pointer-events-auto rounded-xl py-2.5 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.08em]">HOW TO PLAY</button>
              <button onPointerDown={() => commands.quit()} className="btn-ghost pointer-events-auto inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[11px] sm:text-[12px] font-semibold tracking-[0.08em]"><Home className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> MENU</button>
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
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-4 anim-fade-in" style={{ background: "radial-gradient(ellipse at center, rgba(60,8,8,0.45) 0%, rgba(8,4,4,0.88) 85%)", padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
      <div className="panel-solid anim-pop flex w-full max-w-[520px] landscape:max-w-[480px] flex-col gap-3 rounded-[20px] sm:rounded-3xl p-3.5 sm:p-4 max-h-[calc(100dvh-32px)] overflow-y-auto scrollbar-none" style={{ borderColor: "rgba(217,80,63,0.45)" }}>
        <div>
          <div className="font-display text-[10px] font-semibold tracking-[0.28em] text-alarm">MISSION FAILED</div>
          <div className="font-display text-[28px] sm:text-[36px] font-bold uppercase leading-none tracking-[0.08em] text-bone">Caught</div>
        </div>
        <div className="rounded-xl border border-alarm/25 bg-alarm/10 px-3 py-2.5">
          <div className="font-display text-[12px] sm:text-[13px] font-semibold tracking-[0.08em] text-alarm">{s.caught.title}</div>
          <div className="mt-1 text-[12px] sm:text-[13px] leading-snug text-bone/90">{s.caught.reason}</div>
        </div>
        <div className="flex gap-2 text-[11px] sm:text-[12px] leading-snug text-bone/65">
          <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" /> <span><span className="font-semibold text-brass-lt">Tip: </span>{s.caught.tip}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button onPointerDown={() => commands.restart()} className="btn-brass pointer-events-auto inline-flex items-center justify-center gap-2 rounded-xl py-3 font-display text-[13px] sm:text-[14px] font-bold tracking-[0.12em]"><RotateCcw className="h-4 w-4" /> TRY AGAIN</button>
          <button onPointerDown={() => commands.quit()} className="btn-ghost pointer-events-auto inline-flex items-center justify-center gap-2 rounded-xl py-3 font-display text-[13px] sm:text-[14px] font-semibold tracking-[0.1em]"><Home className="h-4 w-4" /> MENU</button>
        </div>
      </div>
    </div>
  );
}

const BADGE_ICON: Record<string, React.ReactNode> = {
  ghost: <Ghost className="h-4 w-4 sm:h-5 sm:w-5" />, silent: <Footprints className="h-4 w-4 sm:h-5 sm:w-5" />, haul: <Gem className="h-4 w-4 sm:h-5 sm:w-5" />,
  tidy: <DoorClosed className="h-4 w-4 sm:h-5 sm:w-5" />, swift: <Zap className="h-4 w-4 sm:h-5 sm:w-5" />,
};
function BadgeRow({ b }: { b: Badge }) {
  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 rounded-xl border px-2.5 py-2 ${b.earned ? "border-brass/50 bg-brass/10" : "border-bone/10 bg-black/20 opacity-50"}`}>
      <div className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border-2 ${b.earned ? "border-brass-lt bg-gradient-to-b from-brass-lt/30 to-brass-dk/30 text-brass-lt shadow-[0_0_12px_rgba(236,210,154,0.3)]" : "border-bone/15 text-bone/35"}`}>
        {BADGE_ICON[b.id] ?? <Award className="h-4 w-4 sm:h-5 sm:w-5" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[11px] sm:text-[12px] font-semibold uppercase leading-none tracking-[0.08em] text-bone truncate">{b.name}</div>
        <div className="text-[10px] sm:text-[11px] leading-tight text-bone/55 truncate">{b.desc}</div>
      </div>
      <div className={`shrink-0 font-display text-[9px] font-bold tracking-[0.12em] ${b.earned ? "text-brass-lt" : "text-bone/35"}`}>{b.earned ? "EARNED" : "LOCKED"}</div>
    </div>
  );
}

export function Complete({ s }: { s: HudState }) {
  if (s.phase !== "complete" || !s.result) return null;
  const r = s.result;
  const earned = r.badges.filter((b) => b.earned).length;
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-3 anim-fade-in overflow-y-auto scrollbar-none" style={{ background: "radial-gradient(ellipse at center, rgba(20,24,30,0.7) 0%, rgba(5,6,9,0.94) 90%)", padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
      <div className="panel-solid anim-pop my-auto grid w-full max-w-[760px] landscape:max-w-[840px] gap-3 sm:gap-4 rounded-[20px] sm:rounded-3xl p-3 sm:p-4 max-h-[calc(100dvh-16px)] landscape:max-h-[calc(100dvh-24px)] overflow-y-auto scrollbar-none min-[680px]:grid-cols-[1fr_1.05fr]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-display text-[10px] font-semibold tracking-[0.24em] text-brass truncate">M01 · THE MAPLE BUNGALOW</div>
              <div className="brass-text font-display text-[24px] sm:text-[32px] landscape:text-[28px] font-bold uppercase leading-none tracking-[0.06em]">Mission<br />Complete</div>
            </div>
            <LogoMark size={32} />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { k: "TIME", v: fmtTime(r.time), i: <Timer className="h-3 w-3" /> },
              { k: "LOOT", v: `${r.lootCount}/${r.lootTotal}`, i: <Gem className="h-3 w-3" /> },
              { k: "BADGES", v: `${earned}/${r.badges.length}`, i: <Award className="h-3 w-3" /> },
              { k: "TOTAL CASH", v: "$" + r.cash.toLocaleString("en-US"), i: <span className="font-display text-[10px]">$</span> },
            ].map((x) => (
              <div key={x.k} className="rounded-xl border border-bone/10 bg-black/30 px-2 py-2 text-center">
                <div className="flex items-center justify-center gap-1 font-display text-[9px] font-semibold tracking-[0.14em] text-brass/80">{x.i}{x.k}</div>
                <div className="font-display text-[16px] sm:text-[18px] font-semibold leading-none tabular-nums text-bone mt-0.5">{x.v}</div>
              </div>
            ))}
          </div>
          <div className="text-[11px] leading-snug text-bone/50">Target: Heirloom Brass Clock (${r.targetValue.toLocaleString("en-US")}){r.bonus > 0 ? ` · bonus +$${r.bonus}` : ""}</div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
            <button onPointerDown={() => commands.restart()} className="btn-brass pointer-events-auto inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[12px] font-bold tracking-[0.08em]"><RotateCcw className="h-4 w-4" /> REPLAY</button>
            <button onPointerDown={() => commands.quit()} className="btn-ghost pointer-events-auto inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[12px] font-semibold tracking-[0.08em]"><Home className="h-4 w-4" /> HOME</button>
          </div>
        </div>
        <div className="min-w-0">
          <div className="mb-1.5 font-display text-[11px] font-semibold tracking-[0.16em] text-bone/60">BADGES EARNED</div>
          <div className="flex flex-col gap-1.5">
            {r.badges.map((b) => <BadgeRow key={b.id} b={b} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
