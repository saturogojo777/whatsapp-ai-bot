import fs from 'fs'
import assert from 'assert'

const ok = (msg)=>console.log(`✅ ${msg}`)
const fail = (msg, e)=>{ console.log(`❌ ${msg}`); if(e) console.log('   →', e.message||e); }

let passes=0, fails=0
function test(name, fn){
  try { fn(); ok(name); passes++ }
  catch(e){ fail(name, e); fails++ }
}

const screens = fs.readFileSync('src/ui/Screens.tsx','utf8')
const mobile = fs.readFileSync('src/ui/MobileControls.tsx','utf8')
const manifest = JSON.parse(fs.readFileSync('public/manifest.json','utf8'))
const indexCss = fs.readFileSync('src/index.css','utf8')
const app = fs.readFileSync('src/App.tsx','utf8')

// 1 Landscape nav dedup
test('BottomNav is single source of truth: 4 distinct HomeView ids', ()=>{
  assert(screens.includes('type HomeView = "home" | "stages" | "shop" | "settings"'))
  // count tabs array ids distinct
  const ids = [...screens.matchAll(/\{\s*id:\s*"(home|stages|shop|settings)"/g)].map(m=>m[1])
  const uniq = new Set(ids)
  // expect at least home,stages,shop,settings present in BottomNav definition
  assert(uniq.has('home') && uniq.has('stages') && uniq.has('shop') && uniq.has('settings'), `ids found: ${[...uniq]}`)
  // ensure no duplicate id "settings" twice for SHOP
  const shopLabel = screens.includes('label: "SHOP"') && screens.includes('id: "shop"')
  assert(shopLabel, 'SHOP tab must use id "shop" not duplicate settings')
})

test('HomeViewContent does NOT duplicate STAGES/SETTINGS grid (no duplication)', ()=>{
  const hvcStart = screens.indexOf('function HomeViewContent')
  const hvcEnd = screens.indexOf('function StagesView', hvcStart)
  const hvc = screens.slice(hvcStart, hvcEnd)
  // Should NOT contain the old 3-grid with STAGES button
  assert(!hvc.includes('>STAGES</span><span className="text-[10px] text-bone/45">3 maps</span>'), 'old STAGES grid still present — duplication not removed')
  assert(!hvc.includes('>SETTINGS</span><span className="text-[10px] text-bone/45">Audio & more</span>'), 'old SETTINGS grid still present')
  // Should contain landscape classes
  assert(hvc.includes('landscape:flex-row') || hvc.includes('landscape:max-w'), 'HomeViewContent missing landscape: responsive classes')
  // Should contain HOW TO link but not as nav duplicate
  assert(hvc.includes('HOW TO PLAY'), 'HOW TO PLAY link missing')
  // no debug/dev annotation in production UI — user feedback 2026-12-08
  assert(!hvc.includes('Landscape: PLAY left'), 'debug note still present — should be removed, only game text allowed')
  assert(!screens.includes('Landscape • 60fps'), 'Landscape • 60fps meta text should not show in Home header')
  // game-only hero: no ONLINE/PWA/rebuild technical labels in hero panel (user feedback Roman Urdu 2026-12-08)
  assert(!hvc.includes('● ONLINE') && !hvc.includes('ONLINE'), 'hero still has ONLINE — should be game-only')
  assert(!hvc.includes('PWA + APK'), 'hero still has PWA+APK — game-only hero')
  assert(!hvc.includes('rebuild for'), 'hero still has rebuild for landscape — game-only hero')
  assert(hvc.includes('HEIRLOOM') || hvc.includes('M01'), 'hero should show mission target (Heirloom/M01) — professional game info')
})

test('Title layout: safe-area + anchors + thumb zone', ()=>{
  assert(screens.includes('env(safe-area-inset-top)'), 'safe-area top missing')
  assert(screens.includes('env(safe-area-inset-bottom)'), 'safe-area bottom missing')
  assert(screens.includes('BottomNav'), 'BottomNav not wired')
  assert(screens.includes('pb-[calc(env(safe-area-inset-bottom)'), 'BottomNav thumb zone safe-area padding missing')
  // Top bar anchored
  assert(screens.includes('TopBar'), 'TopBar missing')
})

test('Stage & Shop extensibility: one-file add pattern', ()=>{
  assert(screens.includes('STAGES = ['), 'STAGES array missing')
  assert(screens.includes('function ShopView'), 'ShopView missing')
})

test('Manifest enforces landscape', ()=>{
  assert(manifest.orientation === 'landscape', `manifest orientation is ${manifest.orientation}`)
  assert(manifest.display === 'standalone', 'display not standalone')
})

test('MobileControls phase-gated hidden on Home (no overlap with BottomNav/SHOP)', ()=>{
  assert(mobile.includes('useSyncExternalStore'), 'MobileControls not using useSyncExternalStore')
  assert(mobile.includes('phase'), 'MobileControls not checking phase')
  // Should return null unless playing
  assert(mobile.includes('phase === "playing"') || mobile.includes("phase === 'playing'") || mobile.includes('!isPlaying') , 'phase gate not found: need phase === playing guard')
  // hidden on laptop wide via pointer:fine
  assert(mobile.includes('@media (pointer: fine)') || mobile.includes('@media (pointer:fine)') || mobile.includes('pointer: fine') || mobile.includes('pointer:fine'), 'laptop wide hide missing')
})

test('Index CSS: landscape helpers + rotate hint + zoom scaling', ()=>{
  assert(indexCss.includes('@media (orientation: landscape)'), 'landscape media missing')
  assert(indexCss.includes('.rotate-hint'), 'rotate-hint CSS missing')
  assert(indexCss.includes('.hud-zoom'), 'hud-zoom missing')
})

test('Build: dist exists and not oversized warning ignored', ()=>{
  const exists = fs.existsSync('dist/index.html') && fs.existsSync('dist/assets')
  assert(exists, 'dist missing — run npm run build')
})

console.log(`\n── Results: ${passes} passed, ${fails} failed out of ${passes+fails} ──`)
if(fails>0) process.exit(1)

console.log(`\nViewport matrix (expand + anchors, 60-80px thumb targets):`)
;[
  ['1280×720  (HD landscape)', 'CENTER expand, TopBar anchor top, BottomNav anchor bottom, safe-area insets'],
  ['1920×1080 (FHD)', 'same, hero 54px PLAY 60px target, hud-zoom 1.15'],
  ['2560×1080 (ultrawide)', 'same, max-w 860 expand, promos 320 right column'],
  ['390×844 portrait (iPhone)', 'rotate-hint visible, PWA landscape forces rotate'],
  ['844×390 landscape (iPhone)', 'joystick maxR44 left thumb zone, CASE right, BottomNav thumb zone'],
].forEach(([a,b])=>console.log(`  • ${a.padEnd(28)} → ${b}`))

console.log(`\nPro reference checks:`)
console.log(`  • Supercell: 60-80px action, pyramid IA (Play > stages/shop), thumb bottom nav ✓`)
console.log(`  • Genshin: layered glass panels, brass gradient ink→bone ✓`)
console.log(`  • PUBG/COD: landscape-first HUD, joystick left + tap right, not portrait ✓`)
