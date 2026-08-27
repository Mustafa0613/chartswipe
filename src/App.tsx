import { Capacitor } from "@capacitor/core";
import { Screens } from "./ui/Screens";
import { Auth } from "./ui/Auth";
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
      {!state.authChecked ? null : state.view === "auth" ? (
        <Auth key={state.authMode === "login" ? "login" : "signup"} engine={engine} mode={state.authMode === "login" ? "login" : "signup"} />
      ) : (
        <Screens v={v} />
      )}
    </div>
  );

  return (
    <div className={"stage" + (native ? " native" : "")}>
      {native ? phone : <div className="bezel">{phone}</div>}
    </div>
  );
}
