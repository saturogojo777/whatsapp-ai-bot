# HUSH HAUL: Mobile — GDD (v2.0)

**One-liner:** Top-down stealth heist — sneak, hide, CASE the guard, steal the prize and vanish. M01 was the Maple Bungalow. Mobile v2 adds touch-first controls, PWA+APK shipping, and a mission hub.

**Pillars:** 1) Quiet is power 2) Read before you move 3) One more run

**Platform:** Mobile-first PWA (Vercel) + Android APK (Capacitor). Landscape 16:9, portrait hint. 60 FPS budget 16.67ms (mobile headroom 30%). Engine: Phaser 4.2.1 + React HUD.

**Core Loop:** Pick mission → brief → infiltrate (sneak/dash, doors, noise, vision) → loot → escape → score/badges → unlock next.

**Feature Index**

| # | Feature | Status | Home |
|---|---------|--------|------|
| 1 | Stealth verbs (sneak 84px/s vs dash 175px/s, vision FOV 104°, range 300px, detection accumulation) | implemented | `src/game/MissionScene.ts` |
| 2 | Resident AI (patrol → suspicious → investigate, 4 waypoints, hear radius, door notice) | implemented | `src/game/resident.ts` |
| 3 | World bake (planks/tiles/rugs, walls, furniture painters, grass/street/hedge, baked lightmap/glow) | implemented | `src/art/world.ts` |
| 4 | Nav grid A* G=10 CLEAR=15 string-pull | implemented | `src/game/nav.ts` |
| 5 | Mobile touch controls (virtual stick + mode buttons + CASE hold) | in progress | `src/ui/MobileControls.tsx` |
| 6 | PWA + APK shell (manifest, icons, vite-plugin-pwa, Capacitor) | in progress | `vite.config.ts`, `public/` |
| 7 | Mission hub & M02 "Lakeside Villa" (2x size, dog patrol, 7 loot, 3 hides) | designed | `src/game/maps/` |
| 8 | Meta progression (cash, badges Ghost/Silent/Haul/Tidy/Swift, stars) | idea | `src/game/store.ts` |
| 9 | Juice & audio (trauma shake, hit-stop, brass HUD, synthesized sfx/ambience) | implemented | `src/game/audio.ts` |

**Numbers that matter:** WORLD 1440x1120, S=2 bake scale, heavyN noise ×1.4, TV mask 0.38 (boost 0.18), door noise 70-170, dash hear 215 vs sneak 36.

**Next questions:** M02 size okay or prefer even larger? Dog vs human guard? Keep 5 badges or add "No CASE" badge?
