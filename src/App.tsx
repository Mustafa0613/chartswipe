import { Capacitor } from "@capacitor/core";
import { Screens } from "./ui/Screens";
import { useTape } from "./game/useTape";
import { useEffect } from "react";

export default function App() {
  const native = Capacitor.isNativePlatform();
  const { v, state, engine } = useTape();

  useEffect(() => {
    const resume = () => {
      try {
        engine.ac?.resume?.();
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("pointerdown", resume, { once: true });
    return () => window.removeEventListener("pointerdown", resume);
  }, [engine]);

  const phone = (
    <div className={"phone " + (native ? "native" : "desktop")}>
      {!native && (
        <div className="statusbar">
          <span style={{ font: "500 11px 'DM Mono'", color: "#8892A6" }}>9:41</span>
          <div style={{ position: "absolute", left: "50%", top: 9, transform: "translateX(-50%)", width: 78, height: 22, borderRadius: 99, background: "#04050A" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ font: "500 10px 'DM Mono'", color: "#8892A6" }}>5G</span>
          </div>
        </div>
      )}
      <Screens v={v} />
      {state.tapeLoading && (
        <div className="loadveil">
          <div style={{ font: "800 11px Manrope", letterSpacing: ".28em", color: "#8892A6" }}>LOADING TAPE</div>
          <div style={{ font: "800 28px Outfit", marginTop: 10 }}>Pulling the datamart</div>
          <p style={{ font: "400 13px/1.5 Manrope", color: "#9AA6BD", marginTop: 10, maxWidth: 280 }}>
            Historical OHLCV and indicators from AlgoBrute. Backup charts stand in if a symbol is short.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className={"stage" + (native ? " native" : "")}>
      {native ? phone : <div className="bezel">{phone}</div>}
    </div>
  );
}
