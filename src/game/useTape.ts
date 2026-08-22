import { useEffect, useRef, useState } from "react";
import { TapeEngine } from "./engine";
import { prefGet, prefSet } from "../native/prefs";

export function useTape() {
  const [, bump] = useState(0);
  const ref = useRef<TapeEngine | null>(null);
  if (!ref.current) {
    ref.current = new TapeEngine({ startingBank: 10000 }, () => bump((n) => n + 1));
  }
  const engine = ref.current;

  useEffect(() => {
    let alive = true;
    (async () => {
      const raw = await prefGet("tape.progress");
      if (!alive || !raw) return;
      try {
        const p = JSON.parse(raw);
        engine.setState({
          handle: p.handle || engine.state.handle,
          handleDraft: p.handle || engine.state.handleDraft,
          handleSet: !!p.handleSet,
          streakDays: p.streakDays ?? engine.state.streakDays,
          cards: p.cards ?? engine.state.cards,
          backedUp: !!p.backedUp,
        });
      } catch {
        /* ignore */
      }
    })();
    return () => {
      alive = false;
      engine.componentWillUnmount();
    };
  }, [engine]);

  useEffect(() => {
    const s = engine.state;
    prefSet(
      "tape.progress",
      JSON.stringify({
        handle: s.handle,
        handleSet: s.handleSet,
        streakDays: s.streakDays,
        cards: s.cards,
        backedUp: s.backedUp,
      }),
    ).catch(() => {});
  }, [engine, engine.state.handle, engine.state.handleSet, engine.state.streakDays, engine.state.cards, engine.state.backedUp]);

  return { engine, v: engine.renderVals(), state: engine.state };
}
