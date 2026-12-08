import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { MissionScene } from "../game/MissionScene";
import { store } from "../game/store";

export default function GameView() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    let game: Phaser.Game | null = null;
    let cancelled = false;
    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
    const size = () => ({
      w: Math.max(2, Math.round(el.clientWidth * dpr())),
      h: Math.max(2, Math.round(el.clientHeight * dpr())),
    });

    (async () => {
      try {
        await Promise.all([document.fonts.load("600 20px Oswald"), document.fonts.load("400 16px Inter")]);
      } catch { /* fonts are optional */ }
      // let the loading screen paint before the (synchronous) world bake begins
      await new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 80)));
      if (cancelled) return;
      const { w, h } = size();
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: el,
        width: w,
        height: h,
        backgroundColor: "#07090d",
        scale: { mode: Phaser.Scale.NONE },
        scene: [MissionScene],
        render: { antialias: true, powerPreference: "high-performance" },
        input: { activePointers: 2 },
        disableContextMenu: true,
        banner: false,
      });
    })();

    const onResize = () => {
      if (!game) return;
      const { w, h } = size();
      game.scale.resize(w, h);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      game?.destroy(true);
      store.set({ phase: "loading" });
    };
  }, []);

  return <div ref={ref} className="absolute inset-0" />;
}
