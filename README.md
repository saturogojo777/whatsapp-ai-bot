# HUSH HAUL — Mobile (Hush Haul M01 + Mobile Edition)

> **Top-down stealth heist — is se bhi best!** Original M01 "Maple Bungalow" + Mobile-first PWA + Android APK + Mission hub.

Playable preview LIVE on `http://localhost:5173` (this sandbox preview) — `npm run dev` se chalta hai.

## 🎮 Kya hai
- **M01 Maple Bungalow** — 1440×1120 baked world, A* nav (G=10), 5 loot (Clock $1500 target), 2 hides, vision FOV 104°, sneaky vs dash, noise masking via TV/radio, CASE slow-mo forecast.
- **Mobile Upgrade (v2)** — virtual joystick (bottom-left), CASE button, sneak/dash on-screen, PWA manifest + service worker (vite-plugin-pwa, 44 precached), Capacitor Android shell (`com.hushhaul.mobile`), portrait hint.

## 🚀 Quick start
```bash
npm install
npm run dev      # preview on 5173, host 0.0.0.0
npm run build    # PWA + singlefile dist (2.1MB precache)
npx cap sync     # copy to android/
# Android APK (needs Android Studio):
npm run cap:open
```

## 📦 Deploy
- **PWA / Vercel:** push `dist/` — Vercel connected, `vercel --prod`
- **APK:** Android Studio → Build → APK

## 🧠 Skills used (80 installed)
Router picks `phaser-core` + `phaser-arcade-physics` + `game-ai` + `level-design` + `game-feel` + `input-systems` + `game-ui-ux` + `performance-optimization` + `audio-design` + `prototype-fast`.

See `docs/GDD.md` for pillars & feature index. New mission **M02 Lakeside Villa** scaffolded in `src/game/maps/mission2.ts`.

## 📂 Structure
```
src/art/world.ts      — baked planks/tiles/furniture, lightmap/glow
src/game/MissionScene.ts — 994 lines stealth loop + stick direct control
src/game/map.ts       — ROOMS/WALLS/DOORS/LOOT/HIDES/LIGHTS
src/ui/MobileControls.tsx — virtual stick
public/manifest.json  — PWA, icons 192/512
android/              — Capacitor project
```

Built with awesome-gamedev-agent-skills (79 skills, router).
