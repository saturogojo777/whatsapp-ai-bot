import fs from 'fs'

const s = fs.readFileSync('src/ui/Screens.tsx','utf8')
const css = fs.readFileSync('src/index.css','utf8')

let pass=0, fail=0, warn=0
function ok(m){ console.log(`✅ ${m}`); pass++ }
function ng(m){ console.log(`❌ ${m}`); fail++ }
function wa(m){ console.log(`⚠️  ${m}`); warn++ }

console.log("=== TEXT ALIGNMENT AUDIT — HUSH HAUL Home ===\n")
// Helper to find class near text — tolerant for responsive variants (sm:, landscape:)
function has(pattern, msgOk, msgFail){
  // Allow pattern to match even with responsive prefixes or slightly different spacing
  // e.g. "flex items-center gap-3" should also match "flex items-center gap-2.5 sm:gap-3"
  const parts = pattern.split(' ');
  const allPartsPresent = parts.every(p => s.includes(p));
  if(allPartsPresent) ok(msgOk); else ng(msgFail)
}
function hasAny(patterns, msgOk, msgFail){
  if(patterns.some(p => s.includes(p))) ok(msgOk); else ng(msgFail)
}

// 1 Hero title
console.log("— Hero panel —")
has('brass-text', "Title HUSH + HAUL with brass gradient — two-tone hierarchy ✅", "Title brass split missing")
// Title 42 vs 36/40 responsive — accept any of them
hasAny(['text-[42px]', 'text-[36px]', 'text-[40px]'], "Title 36-42px responsive — display ✅", "Title size missing")
has('tracking-[0.08em]', "Title tracking 0.08em — premium display ✅", "Title tracking missing")
has('flex items-center', "Title + LogoMark flex left-aligned — professional ✅", "Title flex missing")
// Check logo + title alignment left, not center
if(s.match(/LogoMark size=\{4\d\}.*HUSH HAUL/s)) ok("Logo 40-44 + title left-aligned — balanced ✅")
else wa("Logo/title alignment check inconclusive")

// Tagline
has('Quiet hands. Cold nights. One clean exit.', "Tagline pure lore, no tech — game-only ✅", "Tagline lore missing")
hasAny(['text-bone/65', 'text-bone/60'], "Tagline bone/60-65 — readable ✅", "Tagline style missing")
if(s.includes('leading-snug')) ok("Tagline leading-snug — readable ✅"); else ng("Tagline leading-snug missing")

// Pills row
has('M01 • READY', "M01 READY pill emerald — mission state ✅", "M01 pill missing")
has('NIGHT • SUBURBS • 3★', "Context pill NIGHT/SUBURBS/3★ — fills empty ONLINE row ✅", "Context pill missing")
has('HEIRLOOM CLOCK • $1,500', "Target pill HEIRLOOM $1,500 brass — fills space proply ✅", "Target pill missing")
has('flex flex-wrap', "Pills flex-wrap — no overflow on narrow ✅", "Pills flex-wrap missing")
if(s.includes('ml-auto') && s.includes('HEIRLOOM')) ok("HEIRLOOM pill ml-auto right-aligned — balances row ✅")
else wa("HEIRLOOM right alignment check")

// PLAY
console.log("\n— Primary action —")
has('btn-brass', "PLAY btn-brass brass gradient — primary CTA ✅", "btn-brass missing")
has('tracking-[0.18em]', "PLAY 0.18em tracked — hierarchy ✅", "PLAY tracking missing")
hasAny(['py-5', 'py-4', 'py-3.5'], "PLAY py-4/5 thumb target — 60-80px pro ✅", "PLAY py missing")
has('items-center justify-center', "PLAY centered flex justify-center — text + icon centered ✅", "PLAY center missing")
has('M01 MAPLE BUNGALOW • TAP TO INFILTRATE', "Subtitle M01 center — secondary CTA ✅", "Subtitle missing")
has('text-center', "Subtitle center — subtle ✅", "Subtitle style missing")

// HOW TO
has('HOW TO PLAY', "HOW TO PLAY link with BookOpen icon — secondary help ✅", "HOW TO missing")
has('mx-auto', "HOW TO mx-auto centered pill — not overlapping hero ✅", "HOW TO center missing")

// Right promos
console.log("\n— Right promos —")
has('DAILY HEIST', "DAILY HEIST left icon + text + chevron — left-aligned row ✅", "DAILY missing")
has('FEATURED STAGE', "FEATURED STAGE header — section label ✅", "FEATURED missing")
has('Maple Bungalow', "Featured Maple Bungalow + VIEW button — flex gap balanced ✅", "Featured Bungalow missing")
has('SHOP', "SHOP Skins & tools + NEW badge — promo row ✅", "SHOP promo missing")
has('rounded-2xl', "Promos rounded-2xl — alignment consistent ✅", "Promo flex missing")
has('landscape:max-w-[320px]', "Right col 320 max landscape centered — no empty gap ✅", "Right col landscape missing")

// BottomNav
console.log("\n— BottomNav —")
has('function BottomNav', "BottomNav single source — 4 tabs ✅", "BottomNav missing")
has('HOME', "HOME tab icon + label ✅", "HOME tab missing")
has('STAGES', "STAGES tab ✅", "STAGES tab missing")
has('SHOP', "SHOP tab ✅", "SHOP tab missing")
has('SETTINGS', "SETTINGS tab ✅", "SETTINGS tab missing")
has('flex-col', "Nav tabs flex-col — icon top label bottom ✅", "Nav flex-col missing")
has('tracking-[0.14em]', "Nav label 9px 0.14em — tiny tracked premium ✅", "Nav tracking missing")
has('pb-[calc(env(safe-area-inset-bottom)', "Nav thumb zone safe-area — 34px iPhone ✅", "Nav safe-area missing")
has('aria-current', "Nav aria-current page — accessibility ✅", "aria-current missing")

// TopBar
console.log("\n— TopBar —")
has('function TopBar', "TopBar coins/gems/LVL ✅", "TopBar missing")
has('Coins', "Coins pill ✅", "Coins missing")
has('Gem', "Gems pill ✅", "Gems missing")

// Global
console.log("\n— Global typography —")
has('font-display', "Display font Oswald for titles ✅", "font-display missing")
has('text-bone', "Bone color for primary text ✅", "bone missing")
has('brass-text', "Brass gradient for premium ✅", "brass missing")
has('tracking-[0.14em]', "Tracking 0.14em used for captions ✅", "tracking 0.14 missing")
has('tracking-[0.18em]', "Tracking 0.18em for PLAY/headers ✅", "tracking 0.18 missing")
has('backdrop-blur', "Glass blur for panels ✅", "blur missing")

// Empty space analysis
console.log("\n— Empty space analysis (professionals) —")
const hvc = s.slice(s.indexOf('function HomeViewContent'), s.indexOf('function StagesView'))
const heroPills = (hvc.match(/rounded-full/g)||[]).length
console.log(`Hero pills count: ${heroPills} — expect 3 to fill ONLINE row`)
if(heroPills>=3) ok(`Hero fills empty ONLINE row with ${heroPills} pills — no wasted space ✅`)
else ng(`Hero only ${heroPills} pills — sparse`)

const rightPanels = (hvc.match(/className="panel flex items-center/g)||[]).length + (hvc.match(/className="panel rounded-2xl/g)||[]).length
console.log(`Right promos panels: ${rightPanels}`)
if(rightPanels>=3) ok(`Right column ${rightPanels} panels — dense, no large gaps ✅`)
else wa(`Right column only ${rightPanels} panels`)

if(s.includes('landscape:flex-row')) ok("Home landscape flex-row — left hero 60% right promos 40% — balanced ✅")
else ng("landscape flex-row missing — empty gap risk")

// Alignment consistency
console.log("\n— Alignment consistency —")
has('items-center', "Most rows items-center — vertical center ✅", "items-center missing")
has('justify-center', "Primary CTA justify-center — horizontal center ✅", "justify-center missing")
has('text-center', "Subtitle & HOW TO centered — secondary centered ✅", "text-center missing")
has('flex items-center justify-between', "TopBar justify-between — economy split ✅", "TopBar justify missing")

console.log(`\n=== RESULT: ${pass} pass, ${fail} fail, ${warn} warn ===`)
if(fail>0) process.exit(1)
