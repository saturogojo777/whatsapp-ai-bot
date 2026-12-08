import GameView from "./ui/GameView";
import Hud, { useHud } from "./ui/Hud";
import { Caught, Complete, Loading, Pause, Title } from "./ui/Screens";
import MobileControls from "./ui/MobileControls";

export default function App() {
  const s = useHud();
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#07090d] font-body">
      <GameView />
      {/* cinematic vignette over the world */}
      <div className="pointer-events-none fixed inset-0 z-[5]" style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
      <Hud s={s} />
      <Title s={s} />
      <Pause s={s} />
      <Caught s={s} />
      <Complete s={s} />
      <Loading s={s} />
      <MobileControls />
      <PortraitHint show={s.phase === "playing"} />
    </div>
  );
}

function PortraitHint({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-1/2 z-40 hidden -translate-y-1/2 justify-center portrait:flex">
      <div className="panel rounded-2xl px-4 py-3 text-center text-[13px] text-bone/85">Rotate your device to landscape for the best view</div>
    </div>
  );
}
