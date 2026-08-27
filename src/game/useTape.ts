import { useEffect, useRef, useState } from "react";
import { TapeEngine } from "./engine";
import { prefGet, prefSet } from "../native/prefs";
import { loadSession } from "../native/auth";
import { loadGuestId } from "../data/daily";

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
      const [session, raw, guestId] = await Promise.all([loadSession(), prefGet("tape.progress"), loadGuestId()]);
      if (!alive) return;
      engine.guestId = guestId;
      let progress = {};
      if (raw) {
        try {
          progress = JSON.parse(raw);
        } catch {
          progress = {};
        }
      }
      const p = progress as {
        handle?: string;
        handleSet?: boolean;
        streakDays?: number;
        cards?: number;
        backedUp?: boolean;
        plays?: number;
      };
      if (session) {
        engine.setState({
          signedIn: true,
          email: session.email,
          displayName: session.name,
          handle: session.nick || p.handle || engine.state.handle,
          handleDraft: session.nick || p.handle || engine.state.handleDraft,
          handleSet: true,
          isGuest: !!session.isGuest,
          streakDays: p.streakDays ?? engine.state.streakDays,
          cards: p.cards ?? engine.state.cards,
          backedUp: !!p.backedUp,
          plays: p.plays ?? 0,
          view: "ready",
          tab: "play",
          authChecked: true,
        });
      } else {
        engine.setState({
          signedIn: false,
          view: "intro",
          streakDays: p.streakDays ?? engine.state.streakDays,
          cards: p.cards ?? engine.state.cards,
          backedUp: !!p.backedUp,
          plays: p.plays ?? 0,
          authChecked: true,
        });
      }
      if (alive) engine.refreshBook();
    })();
    return () => {
      alive = false;
      engine.componentWillUnmount();
    };
  }, [engine]);

  useEffect(() => {
    const s = engine.state;
    if (!s.authChecked) return;
    prefSet(
      "tape.progress",
      JSON.stringify({
        handle: s.handle,
        handleSet: s.handleSet,
        streakDays: s.streakDays,
        cards: s.cards,
        backedUp: s.backedUp,
        plays: s.plays,
      }),
    ).catch(() => {});
  }, [engine, engine.state.handle, engine.state.handleSet, engine.state.streakDays, engine.state.cards, engine.state.backedUp, engine.state.plays, engine.state.authChecked]);

  return { engine, v: engine.renderVals(), state: engine.state };
}
