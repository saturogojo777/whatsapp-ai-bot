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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 anim-fade-in" onPointerDown={onClose}>
      <div className="panel anim-pop max-h-[90vh] w-full max-w-[760px] overflow-y-auto rounded-3xl p-5" onPointerDown={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <div className="font-display text-xl font-semibold uppercase tracking-[0.18em] text-brass-lt">How to play</div>
          <button onPointerDown={(e) => { e.stopPropagation(); onClose(); }} className="btn-ghost pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <p className="mb-3 text-[13px] text-bone/70">Steal the <span className="text-brass-lt">Heirloom Brass Clock</span> and escape via garden gate.</p>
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

// ── NEW MOBILE HOME — game-ui-ux: anchors, safe-area, screen stack, focus ──
type HomeView = "home" | "stages" | "shop" | "settings";

const STAGES = [
  { id: 1, title: "Maple Bungalow", sub: "M01 • Suburbs • Night", diff: "TEACH", loot: "$1,500", stars: 3, earned: 0, unlocked: true, icon: <Home className="h-6 w-6" />, color: "from-emerald-500/20 to-emerald-900/30" },
  { id: 2, title: "Lakeside Villa", sub: "M02 • Lake • Rain", diff: "TRICKY", loot: "$2,400", stars: 3, earned: 0, unlocked: false, icon: <Map className="h-6 w-6" />, color: "from-sky-500/15 to-slate-800/30" },
  { id: 3, title: "Highrise Penthouse", sub: "M03 • City • Dawn", diff: "HARD", loot: "$4,200", stars: 3, earned: 0, unlocked: false, icon: <Crown className="h-6 w-6" />, color: "from-amber-500/15 to-orange-900/20" },
];

function TopBar({ coins, gems }: { coins: number; gems: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5 rounded-full border border-bone/10 bg-black/40 px-2.5 py-1.5 backdrop-blur">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-600 text-[#1a1205]"><Coins className="h-3.5 w-3.5" /></div>
        <span className="font-display text-[13px] font-semibold tabular-nums text-bone">{coins.toLocaleString()}</span>
        <button aria-label="Buy coins" onPointerDown={()=>{ sfx.click(); if(navigator.vibrate) navigator.vibrate(10); }} className="pointer-events-auto flex h-5 w-5 items-center justify-center rounded-full bg-bone/10 text-bone/60 text-[12px] active:scale-90">+</button>
      </div>
      <div className="flex items-center gap-1.5 rounded-full border border-bone/10 bg-black/40 px-2.5 py-1.5 backdrop-blur">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-b from-sky-300 to-violet-600 text-white"><Gem className="h-3.5 w-3.5" /></div>
        <span className="font-display text-[13px] font-semibold tabular-nums text-bone">{gems}</span>
        <button aria-label="Buy gems" onPointerDown={()=>{ sfx.click(); if(navigator.vibrate) navigator.vibrate(10); }} className="pointer-events-auto flex h-5 w-5 items-center justify-center rounded-full bg-bone/10 text-bone/60 text-[12px] active:scale-90">+</button>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-brass/20 bg-brass/10 px-3 py-1.5">
        <Trophy className="h-3.5 w-3.5 text-brass" /><span className="font-display text-[11px] tracking-[0.14em] text-brass-lt">LVL 4</span>
      </div>
    </div>
  );
}

// Bottom nav — single source of truth for nav (no duplication in center grid)
// AAA: 4 tabs thumb-zone safe-area 60-80px hit target, extensible: add entry + extend HomeView
function BottomNav({ active, onChange }: { active: HomeView; onChange:(v:HomeView)=>void }) {
  const tabs: { id: HomeView; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: "home", label: "HOME", icon: <Home className="h-5 w-5" /> },
    { id: "stages", label: "STAGES", icon: <Map className="h-5 w-5" />, badge: "3" },
    { id: "shop", label: "SHOP", icon: <ShoppingBag className="h-5 w-5" />, badge: "NEW" },
    { id: "settings", label: "SETTINGS", icon: <Settings className="h-5 w-5" /> },
  ];
  return (
    <nav aria-label="Primary" className="pointer-events-auto mx-auto flex w-full max-w-[560px] items-center justify-around gap-1 rounded-[20px] border border-bone/10 bg-black/50 p-1.5 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
      {tabs.map((t)=> {
        const isActive = active===t.id;
        return (
        <button key={t.id} aria-current={isActive? "page": undefined} onPointerDown={()=>{ sfx.click(); if(typeof navigator!=="undefined" && (navigator as any).vibrate) (navigator as any).vibrate(10); onChange(t.id); }} className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-[14px] py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass transition ${isActive ? "bg-brass text-[#1a1205] shadow" : "text-bone/60 hover:bg-bone/5 hover:text-bone/90"}`}>
          <span className="relative">{t.icon}{t.badge && <span className="absolute -right-2 -top-1 rounded-full bg-alarm px-1 py-0.5 text-[7px] font-bold leading-none text-white border border-white/20">{t.badge}</span>}</span>
          <span className="font-display text-[9px] tracking-[0.14em]">{t.label}</span>
        </button>
      )})}
    </nav>
  );
}

function HomeViewContent({ onStages, onHow, onPlay }: { onStages: () => void; onHow: () => void; onPlay: () => void }) {
  const playRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { playRef.current?.focus(); }, []);
  const uiClick = ()=>{ sfx.click(); if(typeof navigator!=="undefined" && (navigator as any).vibrate) (navigator as any).vibrate(12); };
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-3 anim-fade-up landscape:max-w-[860px] landscape:flex-row landscape:gap-4 landscape:items-stretch">
      {/* LEFT: hero + PLAY — primary action, no nav duplication */}
      <div className="flex flex-1 flex-col gap-3 landscape:min-w-0">
        <div className="panel rounded-[28px] p-5 sm:p-6 landscape:p-5">
          <div className="flex items-center gap-3">
            <LogoMark size={44} />
            <div>
              <div className="font-display text-[11px] tracking-[0.42em] text-brass">STEALTH • HEIST • MOBILE</div>
              <h1 className="font-display text-[42px] font-bold leading-none tracking-[0.08em] sm:text-[54px] landscape:text-[44px]"><span className="text-bone">HUSH</span> <span className="brass-text">HAUL</span></h1>
            </div>
          </div>
          <p className="mt-2 text-[13px] leading-snug text-bone/65">Quiet hands. Cold nights. One clean exit — rebuilt for <span className="text-bone">landscape</span> phones.</p>
          <div className="mt-4 flex items-center gap-2 text-[11px]">
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 font-medium tracking-[0.12em] text-emerald-300 border border-emerald-500/20">● ONLINE</span>
            <span className="text-bone/40">•</span><span className="text-bone/55">v2.0 • PWA + APK</span>
            <span className="ml-auto hidden landscape:inline text-bone/30">Landscape • 60fps</span>
            <span className="ml-auto hidden sm:inline landscape:hidden text-bone/30">Portrait & landscape</span>
          </div>
        </div>
        <button ref={playRef} onPointerDown={()=>{ uiClick(); onPlay(); }} className="btn-brass pointer-events-auto relative flex w-full items-center justify-center gap-3 rounded-[20px] py-5 font-display text-[18px] font-bold tracking-[0.18em] shadow-[0_12px_30px_rgba(0,0,0,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass-lt active:scale-[0.98] transition-transform landscape:py-6">
          <span className="absolute inset-0 rounded-[20px] bg-white/0 hover:bg-white/5 transition" />
          <Play className="h-6 w-6" fill="currentColor" /> PLAY
          <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-bone text-[10px] font-bold text-[#1a1205] border border-brass/30">▶</span>
        </button>
        <div className="-mt-1 text-center text-[11px] tracking-[0.14em] text-bone/45">M01 MAPLE BUNGALOW • TAP TO INFILTRATE</div>
        <button onPointerDown={()=>{uiClick(); onHow();}} className="pointer-events-auto mx-auto flex items-center gap-1.5 rounded-full border border-bone/10 bg-black/20 px-3 py-1.5 text-[11px] tracking-[0.14em] text-bone/60 hover:bg-bone/5 hover:text-bone/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass">
          <BookOpen className="h-3.5 w-3.5" /> HOW TO PLAY <span className="text-bone/30">• 60s</span>
        </button>
      </div>
      {/* RIGHT: contextual promos — NO STAGES/SETTINGS duplication (those live in BottomNav only) */}
      <div className="flex flex-1 flex-col gap-2 landscape:max-w-[320px] landscape:justify-center">
        <div className="panel flex items-center gap-3 rounded-2xl p-3 border-brass/20 bg-gradient-to-br from-amber-500/10 to-orange-600/10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white"><Crown className="h-5 w-5" /></div>
          <div className="flex-1"><div className="font-display text-[12px] font-semibold tracking-[0.12em]">DAILY HEIST</div><div className="text-[11px] text-bone/55">+200 coins today</div></div>
          <ChevronRight className="h-4 w-4 text-bone/30" />
        </div>
        <div className="panel rounded-2xl p-3">
          <div className="flex items-center gap-2 text-[11px] tracking-[0.14em] text-bone/40"><Trophy className="h-3.5 w-3.5 text-brass" /> FEATURED STAGE</div>
          <div className="mt-2 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/20 text-emerald-300"><Home className="h-6 w-6" /></div>
            <div className="flex-1"><div className="font-display text-[13px] font-semibold">Maple Bungalow</div><div className="text-[11px] text-bone/50">Night • Suburbs • 3★</div></div>
            <button onPointerDown={()=>{uiClick(); onStages();}} className="pointer-events-auto rounded-full bg-bone/10 px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] text-bone hover:bg-bone/15">VIEW</button>
          </div>
        </div>
        <div className="panel flex items-center gap-3 rounded-2xl p-3 opacity-90">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white"><ShoppingBag className="h-5 w-5" /></div>
          <div className="flex-1"><div className="font-display text-[12px] font-semibold tracking-[0.12em]">SHOP</div><div className="text-[11px] text-bone/55">Skins & tools</div></div>
          <span className="rounded-full bg-alarm px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-white">NEW</span>
        </div>
        <div className="hidden landscape:flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2 text-[11px] text-bone/40 border border-bone/5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" /> Landscape: PLAY left, promos right — no duplicate nav
        </div>
      </div>
    </div>
  );
}

function StagesView({ onBack, onPlay }: { onBack: () => void; onPlay: (id:number)=>void }) {
  return (
    <div className="panel-solid w-full max-w-[640px] rounded-[24px] p-4 anim-pop">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Map className="h-5 w-5 text-brass" /><h2 className="font-display text-[18px] font-semibold tracking-[0.16em]">STAGES</h2><span className="rounded-full bg-bone/10 px-2 py-0.5 text-[10px] tracking-[0.14em] text-bone/60">3 MAPS</span></div>
        <button onPointerDown={onBack} className="btn-ghost pointer-events-auto rounded-full px-4 py-2 font-display text-[12px] tracking-[0.14em]">BACK</button>
      </div>
      <div className="mt-3 grid gap-3">
        {STAGES.map((st) => (
          <div key={st.id} className={`relative overflow-hidden rounded-2xl border p-4 flex gap-4 ${st.unlocked ? "bg-black/20 border-brass/20" : "bg-black/30 border-bone/10 opacity-60"}`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${st.color} pointer-events-none`} />
            <div className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border ${st.unlocked ? "bg-black/30 border-brass/20 text-brass-lt" : "bg-black/40 border-bone/10 text-bone/40"}`}>{st.icon}</div>
            <div className="relative min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display text-[13px] font-semibold tracking-[0.12em]">{st.title}</span>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] border ${st.unlocked ? "border-emerald-500/30 text-emerald-300 bg-emerald-500/10" : "border-bone/10 text-bone/40"}`}>{st.diff}</span>
                {st.id===1 && <span className="ml-auto text-[11px] text-bone/50">★ {st.stars}/3</span>}
              </div>
              <div className="text-[11px] text-bone/55">{st.sub} • Loot {st.loot}</div>
              <div className="mt-1 flex gap-1">
                {[1,2,3].map(i=> <Star key={i} className={`h-3.5 w-3.5 ${i<=st.earned ? "fill-amber-400 text-amber-400" : "text-bone/15"}`} />)}
                <span className="ml-2 text-[10px] text-bone/40">{st.unlocked ? `${st.earned}/3 stars` : "Locked"}</span>
              </div>
            </div>
            <div className="relative flex flex-col items-end justify-center gap-1">
              {st.unlocked ? (
                <button onPointerDown={()=>onPlay(st.id)} className="btn-brass pointer-events-auto rounded-xl px-5 py-2.5 font-display text-[12px] font-bold tracking-[0.14em] flex items-center gap-1.5"><Play className="h-3.5 w-3.5" fill="currentColor" /> PLAY</button>
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-bone/5 border border-bone/10 text-bone/30"><Lock className="h-4 w-4" /></div>
              )}
              {!st.unlocked && <span className="text-[10px] tracking-[0.12em] text-bone/30">COMING SOON</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-bone/5 p-3 text-center text-[11px] text-bone/50">Earn <Star className="inline h-3 w-3 fill-amber-400 text-amber-400" /> stars in M01 to unlock M02 • M03 needs 6 stars</div>
    </div>
  );
}

function SettingsView({ s, onBack }: { s: HudState; onBack: () => void }) {
  const [haptics, setHaptics] = useState(true);
  const [graphics, setGraphics] = useState<"low"|"med"|"high">("high");
  return (
    <div className="panel-solid w-full max-w-[520px] rounded-[24px] p-4 anim-pop">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Settings className="h-5 w-5 text-brass" /><h2 className="font-display text-[18px] font-semibold tracking-[0.16em]">SETTINGS</h2></div>
        <button onPointerDown={onBack} className="btn-ghost pointer-events-auto rounded-full px-4 py-2 font-display text-[12px] tracking-[0.14em]">BACK</button>
      </div>

      <div className="mt-4 space-y-3">
        <div className="rounded-2xl border border-bone/10 bg-black/20 p-3">
          <div className="font-display text-[11px] tracking-[0.16em] text-bone/50 mb-2">AUDIO</div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-[13px]"><Volume2 className="h-4 w-4 text-bone/60" /> Sound FX</span>
            <button onPointerDown={()=>commands.toggleSound()} className={`pointer-events-auto relative flex h-7 w-12 items-center rounded-full border p-1 transition ${s.soundOn ? "bg-brass border-brass" : "bg-bone/10 border-bone/15"}`}>
              <span className={`h-5 w-5 rounded-full bg-white shadow transition ${s.soundOn ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-[13px]"><Bell className="h-4 w-4 text-bone/60" /> Music</span>
            <button onPointerDown={()=>{}} className="pointer-events-auto relative flex h-7 w-12 items-center rounded-full bg-brass border-brass p-1"><span className="h-5 w-5 rounded-full bg-white shadow translate-x-5" /></button>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-[13px]"><Sparkles className="h-4 w-4 text-bone/60" /> Haptics</span>
            <button onPointerDown={()=>setHaptics(!haptics)} className={`pointer-events-auto relative flex h-7 w-12 items-center rounded-full border p-1 transition ${haptics ? "bg-brass border-brass" : "bg-bone/10 border-bone/15"}`}>
              <span className={`h-5 w-5 rounded-full bg-white shadow transition ${haptics ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-bone/10 bg-black/20 p-3">
          <div className="font-display text-[11px] tracking-[0.16em] text-bone/50 mb-2">DISPLAY</div>
          <div className="flex items-center justify-between">
            <span className="text-[13px]">Graphics</span>
            <div className="flex gap-1 rounded-full bg-black/30 p-1 border border-bone/10">
              {(["low","med","high"] as const).map(k=>(
                <button key={k} onPointerDown={()=>setGraphics(k)} className={`pointer-events-auto rounded-full px-3 py-1 text-[11px] font-medium tracking-[0.12em] ${graphics===k ? "bg-brass text-[#1a1205]" : "text-bone/60"}`}>{k.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <div className="mt-2 text-[11px] text-bone/40">High keeps 60fps with shadows & glow. Low saves battery.</div>
        </div>

        <div className="rounded-2xl border border-bone/10 bg-black/20 p-3 flex items-center justify-between">
          <div><div className="font-display text-[12px] tracking-[0.12em]">CONTROLS</div><div className="text-[11px] text-bone/50">Left stick + CASE • Right tap to move</div></div>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 text-[10px] tracking-[0.12em] text-emerald-300">MOBILE</span>
        </div>

        <div className="flex gap-2">
          <button onPointerDown={onBack} className="btn-brass pointer-events-auto flex-1 rounded-xl py-3 font-display text-[13px] font-semibold tracking-[0.14em]">SAVE</button>
          <button onPointerDown={()=>{ if(confirm("Reset progress?")) location.reload(); }} className="btn-ghost pointer-events-auto rounded-xl px-4 py-3 font-display text-[12px] tracking-[0.12em]">RESET</button>
        </div>
        <div className="text-center text-[10px] tracking-[0.16em] text-bone/25">HUSH HAUL MOBILE • v2.0 • Build 78d52c5</div>
      </div>
    </div>
  );
}

function ShopView({ onBack }: { onBack: () => void }) {
  return (
    <div className="panel-solid w-full max-w-[520px] rounded-[24px] p-4 anim-pop">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><ShoppingBag className="h-5 w-5 text-brass" /><h2 className="font-display text-[18px] font-semibold tracking-[0.16em]">SHOP</h2><span className="rounded-full bg-alarm px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] text-white">NEW</span></div>
        <button onPointerDown={onBack} className="btn-ghost pointer-events-auto rounded-full px-4 py-2 font-display text-[12px] tracking-[0.14em]">BACK</button>
      </div>
      <div className="mt-4 grid gap-3">
        <div className="rounded-2xl border border-brass/20 bg-gradient-to-br from-amber-500/10 to-orange-600/10 p-4 flex gap-3 items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white"><Crown className="h-6 w-6" /></div>
          <div><div className="font-display text-[13px] font-semibold">Daily Heist Pass</div><div className="text-[11px] text-bone/60">+200 coins • 7-day streak</div></div>
          <span className="ml-auto rounded-full bg-emerald-500 text-white px-2 py-1 text-[10px] font-bold">FREE</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            {n:"Shadow Suit", p:"800", c:"from-slate-700 to-slate-900", d:"-15% noise"},
            {n:"Silent Soles", p:"500", c:"from-violet-600 to-fuchsia-700", d:"Dash quieter"},
            {n:"Brass Kit", p:"1200", c:"from-amber-600 to-orange-700", d:"+1 loot slot"},
            {n:"Night Vision", p:"2000", c:"from-emerald-700 to-teal-800", d:"FOV +10°"},
          ].map(x=> (
            <div key={x.n} className="rounded-2xl border border-bone/10 bg-black/20 p-3">
              <div className={`h-16 rounded-xl bg-gradient-to-br ${x.c} flex items-center justify-center text-white/80`}><ShoppingBag className="h-6 w-6" /></div>
              <div className="mt-2 font-display text-[12px] font-semibold">{x.n}</div>
              <div className="text-[11px] text-bone/50">{x.d}</div>
              <div className="mt-1 flex items-center gap-1 text-[11px]"><Coins className="h-3 w-3 text-amber-400" /> {x.p}</div>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-bone/5 p-3 text-center text-[11px] text-bone/40">Shop is preview UI — purchases hook to Supabase + Vercel. Extensible: add item = one object in array.</div>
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
      // M02/M03 locked toast
      // reuse toast via store? simple alert via HowTo-like
      setView("stages");
      return;
    }
    commands.start();
  };

  return (
    <>
      {/* backdrop */}
      <div className="fixed inset-0 z-20 anim-fade-in" style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(200,161,90,0.12) 0%, transparent 50%), linear-gradient(180deg, rgba(7,9,13,0.96) 0%, rgba(7,9,13,0.55) 40%, rgba(7,9,13,0.92) 100%), radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />

      {/* safe-area + anchors: top bar + centered stack */}
      <div className="fixed inset-0 z-30 flex flex-col" style={{ padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)" }}>
        {/* top bar anchored */}
        <div className="flex items-center justify-between gap-3 px-3 py-3 sm:px-6 landscape:py-2 [@media(orientation:landscape)_and_(max-height:500px)]:py-1.5">
          <div className="flex items-center gap-2">
            <LogoMark size={28} />
            <span className="hidden sm:inline font-display text-[10px] tracking-[0.32em] text-brass">HUSH HAUL MOBILE</span>
          </div>
          <TopBar coins={1240} gems={42} />
          <button onPointerDown={() => setView("settings")} className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-bone/10 bg-black/30 text-bone/70 backdrop-blur" aria-label="Settings"><Settings className="h-4 w-4" /></button>
        </div>

        {/* center stack — anchor center, containers handle portrait vs landscape */}
        <div className="flex flex-1 items-center justify-center p-3 sm:p-6 overflow-y-auto landscape:py-2 landscape:items-start landscape:pt-2 [@media(orientation:landscape)_and_(max-height:500px)]:items-start">
          {view === "home" && <HomeViewContent onStages={()=>setView("stages")} onHow={()=>setHow(true)} onPlay={()=>onPlay(1)} />}
          {view === "stages" && <StagesView onBack={()=>setView("home")} onPlay={onPlay} />}
          {view === "shop" && <ShopView onBack={()=>setView("home")} />}
          {view === "settings" && <SettingsView s={s} onBack={()=>setView("home")} />}
        </div>

        {/* AAA bottom nav + hint — thumb zone, safe-area, extensible */}
        <div className="px-3 pb-[calc(env(safe-area-inset-bottom)+8px)] sm:px-6 landscape:pb-[calc(env(safe-area-inset-bottom)+4px)] landscape:pt-1">
          <BottomNav active={view} onChange={setView} />
          <div className="mt-1.5 flex items-center justify-center gap-2 text-[10px] tracking-[0.16em] text-bone/20">
            <span className="hidden sm:inline">TAP PLAY • DRAG STICK • HOLD CASE</span><span className="hidden sm:inline">•</span><span>PWA + APK • v2 PREMIUM</span>
          </div>
        </div>
      </div>

      {how && <HowTo onClose={() => setHow(false)} />}
      {/* Portrait rotate hint — landscape-first AAA: suggest rotate, per COD/PUBG */}
      <div className="rotate-hint fixed inset-0 z-[60] flex-col items-center justify-center gap-3 bg-[#07090d]/90 p-6 text-center backdrop-blur-md pointer-events-none landscape:hidden">
        <div className="rounded-2xl border border-brass/20 bg-black/40 p-4">
          <div className="font-display text-[14px] tracking-[0.18em] text-brass-lt">ROTATE YOUR DEVICE</div>
          <div className="mt-1 text-[12px] leading-snug text-bone/60">HUSH HAUL is built for <span className="text-bone/90">landscape</span> — like PUBG & COD Mobile.<br/>Turn your phone sideways for the best heist.</div>
          <div className="mt-3 text-[16px]">↻</div>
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
          <div className="mt-1.5 text-[10.5px] leading-snug text-bone/50">Target: Heirloom Brass Clock (${r.targetValue.toLocaleString("en-US")}){r.bonus > 0 ? ` · bonus +$${r.bonus}` : ""}</div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
            <button onPointerDown={() => commands.restart()} className="btn-brass pointer-events-auto flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[12.5px] font-semibold tracking-[0.14em]"><RotateCcw className="h-4 w-4" /> REPLAY</button>
            <button onPointerDown={() => commands.quit()} className="btn-ghost pointer-events-auto flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-[12.5px] tracking-[0.14em]"><Home className="h-4 w-4" /> HOME</button>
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
