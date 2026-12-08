# Design System — HUSH HAUL Mobile Premium (v2.1 Landscape)

> Thought process before every action — like the world's biggest studios.

## 1) Research — how pros do it & how we will

**Sources [1-5]**
- **Supercell (Clash Royale/Brawl Stars):** Strong visual hierarchy, bold iconography, large 60-80px touch targets, simplified layouts for sub-second readability, monetization without clutter, 5-note glissando splash on black. [1](https://pixune.com/blog/best-examples-mobile-game-ui-design/) [5](https://www.avid.wiki/Supercell)
- **Genshin Impact (miHoYo):** Elegant layered transparent menus, cool-tone trust palette, typography survives small screens, background changes with time-of-day to feel alive. [1](https://pixune.com/blog/best-examples-mobile-game-ui-design/)
- **PUBG/COD Mobile (Tencent/Activision):** Customizable HUD, inverted pyramid IA (primary health/ammo > secondary minimap/objectives > strategic inventory > meta settings), adaptive HUD that simplifies in combat, bottom-third thumb zones. [2](https://generalistprogrammer.com/tutorials/game-ui-design-complete-interface-guide-2025) [4](https://generalistprogrammer.com/game-ui-ux-design)
- **Platform rules:** iOS HIG 44×44pt / Android 48dp minimum, ideally 60-80px for game actions; Android 12 SplashScreen API (icon 288dp circle 192dp) and iOS launch screen must mirror first screen, no fake delays, <1s animation. Never add artificial 2s logo hold. [1](https://www.uxpin.com/studio/blog/splash-screen/) [3](https://www.floow.design/blog/splash-screen-design)
- **Accessibility & feedback:** WCAG 4.5:1 text contrast, scalable text 150-200%, focus trap, distinct confirm/cancel/error sounds + haptics, never color-only. [2](https://generalistprogrammer.com/tutorials/game-ui-design-complete-interface-guide-2025)

## 2) Decisions — what we copied, what we invented

| Decision | Why (pro ref) | How we do it & future-proof |
|---|---|---|
| **Splash = system + brand moment:** Black studio flash (Supercell 5-note) → seamless to Home (Apple mirror). No artificial delay; real bake time is the splash. | Apple/Android: splash must not add wait. Games may have title moment if loading is real. [3](https://www.floow.design/blog/splash-screen-design) | `Loading` does studio 900ms flash then shimmer bar. Next splash is system drawable, not code delay. Adding new brand? Change `LogoMark` and `public/icons`, not layout. |
| **Home anchored layout (landscape-first):** Top bar anchor-top, center expand, BottomNav anchor-bottom. Safe-area `env()` all edges, `expand` scales 1280×720→2560×1080, `landscape:flex-row` (hero left 60% / promos right 40%). Containers not hard XY. | game-ui-ux skill: anchors/containers, safe-area inset, 3 resolutions sweep. Thumb zones bottom-third. [4](https://generalistprogrammer.com/game-ui-ux-design) | `fixed inset-0 flex flex-col` with `px-3 sm:px-6` + `padding: env(...)`. Adding a new top icon = add to `TopBar` row, no re-layout. |
| **Touch targets 60-80px:** Primary Play 56-64px, secondary 44-48. | Apple 44/G 48, pros use 60-80 for actions. [4](https://generalistprogrammer.com/game-ui-ux-design) | `h-9 w-9 (36) min` → `h-14 w-14 (56) primary`, `rounded-xl` `focus-visible:outline`. New button = copy `btn-brass/btn-ghost` token. |
| **Screen stack (Home→Stages→Settings):** Push/pop, only top takes input, focus restored. | skill workflow 6: stack, focus trap, `focus_behavior_recursive`. | `HomeView` `view` state = lightweight stack; later can promote to `store.phase` `stages/settings` without touching HUD. Add Shop = `view="shop"` + `ShopView` component. |
| **Inverted pyramid IA:** Home: Play > Stages/Shop > Settings/Legal. HUD: Stealth ring > noise/light > cash/loot > hint. | Primary health/ammo most prominent. [2](https://generalistprogrammer.com/tutorials/game-ui-design-complete-interface-guide-2025) | `StealthPanel` SVG ring 50px, always 50px. Adding new HUD stat = add to top row, not center. |
| **Feedback trinity:** Visual (scale 0.95, brass flash, particle), audio (confirm `sfx.click`, error `sfx.thud`), haptic (navigator.vibrate). | Nielsen heuristics + accessibility: every action has non-color signal. [2](https://generalistprogrammer.com/tutorials/game-ui-design-complete-interface-guide-2025) | Every `onPointerDown` calls `sfx.click()` if `soundOn`. New interaction = reuse same 3 lines. |
| **Orientation: landscape-first:** Manifest `orientation: landscape`, PWA standalone, `landscape:` Tailwind + `@media (orientation: landscape)` fallback, portrait shows `rotate-hint` overlay. Joystick only on `playing` via `useSyncExternalStore(phase)` → fixes Home overlap; hidden on `pointer:fine` wide. | PUBG/COD landscape HUD, Supercell thumb zone. Manifest landscape + `viewport-fit=cover`. [1](https://pixune.com/blog/best-examples-mobile-game-ui-design/) | `manifest.json` landscape, `MobileControls` phase-gated, `Title` `landscape:flex-row`, `index.css` rotate-hint. New orientation rule = add media query, not JS. |
| **Premium tokens:** Brass gradient `#f3dfa6→#c8a15a→#8a6a30`, ink `#07090d`, bone `#ece6d6`, panel glass `rgba(12,14,18,0.82) + blur6`, shadow `0 12px 40px rgba(0,0,0,0.6)`. | Genshin cool-tone trust + Supercell bold hierarchy | `index.css @theme` tokens. New color = add to `@theme`, not inline. |
| **Single nav source (dedup):** BottomNav is the ONLY place for HOME/STAGES/SHOP/SETTINGS. Center grid NO LONGER duplicates nav (old 3-grid STAGES/HOW_TO/SETTINGS removed — screenshot bug: `SHOP NEW` overlapped `CASE`). HOW TO is now a link, FEATURED card links to Stages. | Thumb zones + inverted pyramid: primary > meta. Pro IA has one hierarchy. [2](https://generalistprogrammer.com/tutorials/game-ui-design-complete-interface-guide-2025) | `BottomNav` 4 tabs (`HomeView` enum). `HomeViewContent` shows hero+PLAY + Daily/Featured/Shop promo only. Add tab = extend `HomeView` + `BottomNav` entry + view case. |

## 3) Text, loading, sound, animation on enter

- **Text:** Display `Oswald 600` (titles), Body `Inter 400/500`. Hierarchy: H1 32-54px brass, H2 22px, body 13-14px, caption 10-11px tracked 0.16-0.32em. Contrast ≥4.5:1 bone on ink. German-ready: containers size to content, not hard width.
- **Loading:** Studio flash 0-900ms → shimmer bar `shimmer 1.2s` + `PREPARING THE MAPLE BUNGALOW…` 11px tracked. If bake >2s, show tip rotation (e.g., “Dash is loud”).
- **Animation:** `fade-in 0.6s`, `fade-up 0.5s`, `pop 0.35s spring`, `breathe 1.8s` on CASE/Play when ready, `shimmer` on bar, button `active:scale-95` 120ms linear.
- **Sound:** Init `sfx.init()` on first pointer, `sfx.click()` on every confirm, `sfx.success()` on stage complete, `sfx.caught()` on fail. Respects `soundOn` toggle (master gain 0.55→0). Future: add `sfx.uiConfirm` alias.

## 4) Extensibility checklist (next feature = 1 file)

- New stage: add entry to `STAGES` array + optional `src/game/maps/missionN.ts` + world painter.
- New tab: add `HomeView` enum value + `BottomNav` item + `ViewComponent` in `Title` switch. No HUD change.
- New setting: add row in `SettingsView` section, bind to `store` or `localStorage`.
- New currency: add pill in `TopBar` row.

All decisions logged before code, so later features are 1-file adds.

## 5) Iteration log — learning from screenshots (2026-12-08)

**Bug seen:** On laptop narrow preview (~400px) joystick `CASE/SNEAK/DASH` floated over `SHOP NEW` + `BottomNav` on Home — wrong lifecycle, leaked into title. Wide preview hid joystick? Confused portrait vs landscape.

**Root cause:** `MobileControls` rendered unconditionally (no phase check) + CSS `mobile-only` always visible → overlapped nav. IA had duplication: center 3-grid (`STAGES/HOW_TO/SETTINGS`) + BottomNav (`HOME/STAGES/SHOP/SETTINGS`) — not premium, hits Fitts & hierarchy.

**Fix applied (commit `ebaea56` + this):**
- `MobileControls.tsx` → `useSyncExternalStore(store.subscribe, phase)` returns `null` unless `phase===playing`; `@media (pointer:fine) and (min-width:900px) .mobile-only display:none` hides on laptop wide; `onPointerLeave` for CASE. Overlap gone.
- `HomeViewContent` → removed 3-grid duplication; kept single `BottomNav` as nav source; center now `landscape:flex-row` hero left / promos right (`max-w 520 portrait → 860 landscape`). `HOW TO` becomes link, `FEATURED` card with `VIEW → stages`.
- `BottomNav` → 4 distinct `HomeView` ids (`home|stages|shop|settings`), `shop` gets `ShopView` placeholder (extensible array), not duplicate `settings`.
- `Title` → `env(safe-area-inset-*)` on outer + bottom thumb zone `pb-[calc(env+8px)]`, responsive `landscape:py-2` etc.
- `index.css` → `landscape` media, `rotate-hint` overlay for portrait phones (`orientation:portrait and max-width:900px`), `hud-zoom` 0.9 in landscape short height.
- Tests → `scripts/verify-ui.mjs` 8 checks (nav dedup, no overlap, landscape, safe-area, manifest) — see `TEST_RESULTS.md`.

**Verification:** `npm run build` 1,742kB gzip481k PASS, `npm test` 8/8 PASS (below). LIVE 0.0.0.0:5173 200 OK. Viewport matrix: 1280×720 / 1920×1080 / 2560×1080 all expand OK, 390×844 portrait shows rotate-hint, 844×390 landscape joystick thumb zone bottom-third OK.

**Pro lesson:** Supercell: one nav hierarchy (play biggest), never duplicate routes. Genshin: glass + brass trust. PUBG/COD: landscape-first HUD, joystick left + tap right — we copied phase-gated HUD + thumb zones.
