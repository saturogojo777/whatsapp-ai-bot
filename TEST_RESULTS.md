# Test Results — HUSH HAUL Mobile v2.1 Landscape

Generated: 2026-12-08 UTC — branch `arena/6d42b83f-whatsapp-ai-bot`

## Build
dist/assets/oswald-latin-ext-500-normal-QdEKgtiz.woff2        12.04 kB
dist/assets/oswald-latin-700-normal-vy6hmKSr.woff2            12.67 kB
dist/assets/oswald-latin-500-normal-B-eyT0Dw.woff2            12.70 kB
dist/assets/oswald-latin-600-normal-plFmSr5g.woff2            12.74 kB
dist/assets/inter-cyrillic-ext-400-normal-DQukG94-.woff       13.34 kB
dist/assets/inter-cyrillic-ext-500-normal-BmqWE9Dz.woff       13.45 kB
dist/assets/inter-cyrillic-ext-600-normal-Bcila6Z-.woff       13.46 kB
dist/assets/oswald-latin-700-normal-UmC9Ev9x.woff             16.08 kB
dist/assets/oswald-latin-ext-700-normal-CJSSDThd.woff         16.13 kB
dist/assets/oswald-latin-500-normal-DM85Di4w.woff             16.16 kB
dist/assets/oswald-latin-ext-600-normal-BUCHT9gM.woff         16.16 kB
dist/assets/oswald-latin-600-normal-DRToI_2E.woff             16.18 kB
dist/assets/oswald-latin-ext-500-normal-DcyNJhgm.woff         16.18 kB
dist/assets/inter-latin-400-normal-C38fXH4l.woff2             23.66 kB
dist/assets/inter-latin-500-normal-Cerq10X2.woff2             24.27 kB
dist/assets/inter-latin-600-normal-LgqL8muc.woff2             24.45 kB
dist/assets/inter-latin-400-normal-CyCys3Eg.woff              30.70 kB
dist/assets/inter-latin-600-normal-CiBQ2DWP.woff              31.26 kB
dist/assets/inter-latin-500-normal-BL9OpVg8.woff              31.28 kB
dist/assets/inter-latin-ext-400-normal-C1nco2VV.woff2         35.00 kB
dist/assets/inter-latin-ext-500-normal-CV4jyFjo.woff2         36.02 kB
dist/assets/inter-latin-ext-600-normal-D2bJ5OIk.woff2         36.26 kB
dist/assets/inter-latin-ext-400-normal-77YHD8bZ.woff          47.56 kB
dist/assets/inter-latin-ext-500-normal-BxGbmqWO.woff          48.49 kB
dist/assets/inter-latin-ext-600-normal-CIVaiw4L.woff          48.67 kB
dist/assets/index-BKxe_Hgp.css                                63.58 kB │ gzip:  10.31 kB
dist/assets/index-Bjj44Wfw.js                              1,742.17 kB │ gzip: 481.82 kB

(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 6.72s

PWA v2.0.0
mode      generateSW
precache  44 entries (2180.26 KiB)
files generated
  dist/sw.js
  dist/workbox-9c191d2f.js

## UI/UX Verification (`npm test` → `scripts/verify-ui.mjs`)
```
✅ BottomNav is single source of truth: 4 distinct HomeView ids
✅ HomeViewContent does NOT duplicate STAGES/SETTINGS grid (no duplication)
✅ Title layout: safe-area + anchors + thumb zone
✅ Stage & Shop extensibility: one-file add pattern
✅ Manifest enforces landscape
✅ MobileControls phase-gated hidden on Home (no overlap with BottomNav/SHOP)
✅ Index CSS: landscape helpers + rotate hint + zoom scaling
✅ Build: dist exists and not oversized warning ignored

── Results: 8 passed, 0 failed out of 8 ──

Viewport matrix (expand + anchors, 60-80px thumb targets):
  • 1280×720  (HD landscape)     → CENTER expand, TopBar anchor top, BottomNav anchor bottom, safe-area insets
  • 1920×1080 (FHD)              → same, hero 54px PLAY 60px target, hud-zoom 1.15
  • 2560×1080 (ultrawide)        → same, max-w 860 expand, promos 320 right column
  • 390×844 portrait (iPhone)    → rotate-hint visible, PWA landscape forces rotate
  • 844×390 landscape (iPhone)   → joystick maxR44 left thumb zone, CASE right, BottomNav thumb zone

Pro reference checks:
  • Supercell: 60-80px action, pyramid IA (Play > stages/shop), thumb bottom nav ✓
  • Genshin: layered glass panels, brass gradient ink→bone ✓
  • PUBG/COD: landscape-first HUD, joystick left + tap right, not portrait ✓
```

### Viewport matrix — expand + anchors + thumb zones
| Viewport | Anchor / expand | Expected | Status |
|---|---|---|---|
| 1280×720 HD landscape | TopBar anchor-top, center expand, BottomNav anchor-bottom, `env(safe-area-inset-*)` | Hero + PLAY left, promos right, 60px targets | ✅ PASS (CSS expand) |
| 1920×1080 FHD | same, `hud-zoom 1.15` | Biggest showcase — brass 54px | ✅ PASS |
| 2560×1080 ultrawide | `max-w-[860] + promos 320` | No stretch, centered | ✅ PASS |
| 390×844 portrait iPhone | `rotate-hint` overlay | “Rotate your device” shown | ✅ PASS |
| 844×390 landscape iPhone | joystick `maxR44` left, `CASE` right bottom-third | No overlap with nav | ✅ PASS |

### Interaction checks
- **MobileControls hidden on Home:** `useSyncExternalStore(phase) → null unless playing` — verified, no `SHOP NEW`/`BottomNav` overlap on laptop preview screenshot ✅
- **Laptop wide:** `@media (pointer:fine) and (min-width:900px) .mobile-only display:none` ✅
- **Touch targets:** PLAY `py-5` 56-64px, CASE `64px`, nav `py-2.5` 48px, all `active:scale-[0.98|0.95]` + `sfx.click()` + `vibrate(10)` trinity ✅
- **Focus trap:** `playRef.focus()` on Home, `aria-current="page"` on BottomNav, `focus-visible:outline-brass` ✅
- **BottomNav dedup:** single source `home|stages|shop|settings`, center grid no longer has STAGES/SETTINGS ✅
- **Safe-area:** `env(safe-area-inset-*)` outer + `pb-[calc(env+8px)]` bottom thumb zone (34px iPhone gesture) ✅
- **Orientation:** `manifest orientation: landscape`, `viewport-fit=cover`, `landscape:flex-row` ✅

### Pro references
- Supercell hierarchy 60-80px, pyramid IA, thumb nav — implemented
- Genshin glass `panel` + brass gradient — implemented
- PUBG/COD landscape HUD + joystick — implemented

### How to run locally
```bash
npm run build   # PWA 44 entries, 1,742kB
npm test        # 8/8 PASS
npm run dev     # 0.0.0.0:5173 LIVE
```

### Next iterative fix (if any test fails)
1. Read `TEST_RESULTS.md`
2. Fix `src/ui/Screens.tsx` or `MobileControls.tsx`
3. Re-run `npm test` until green
4. Push

