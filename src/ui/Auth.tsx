import { useState } from "react";
import type { TapeEngine } from "../game/engine";
import {
  checkGmailCode,
  hashPass,
  issueGmailCode,
  loadAccounts,
  normEmail,
  sanitizeNick,
  saveAccounts,
  saveSession,
  validEmail,
} from "../native/auth";

type Mode = "signup" | "login";
type Step = "form" | "verify";

function errMsg(e: unknown, fallback: string) {
  return e instanceof Error && e.message ? e.message : fallback;
}

export function Auth({ engine, mode: startMode }: { engine: TapeEngine; mode: Mode }) {
  const [mode, setMode] = useState<Mode>(startMode);
  const [step, setStep] = useState<Step>("form");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [nick, setNick] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const signup = mode === "signup";

  function switchMode(next: Mode) {
    setMode(next);
    setStep("form");
    setCode("");
    setErr("");
  }

  async function goVerify() {
    const em = normEmail(email);
    const nickname = sanitizeNick(nick);
    if (!validEmail(em)) {
      setErr("Enter a valid email.");
      return;
    }
    if (pass.length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }
    if (signup) {
      if (name.trim().length < 2) {
        setErr("Enter your name.");
        return;
      }
      if (nickname.length < 2) {
        setErr("Pick a nickname (letters, numbers, _).");
        return;
      }
    }
    setBusy(true);
    setErr("");
    try {
      const map = await loadAccounts();
      if (signup) {
        if (map[em]) {
          setErr("That email already has an account. Login instead.");
          setBusy(false);
          return;
        }
      } else {
        const rec = map[em];
        if (!rec || rec.pass !== (await hashPass(rec.salt, pass))) {
          setErr("Email or password does not match.");
          setBusy(false);
          return;
        }
      }
      const sent = await issueGmailCode(em);
      if (sent.emailed) {
        setStep("verify");
        setCode("");
      } else {
        await finishAccount();
      }
    } catch (e) {
      setErr(errMsg(e, "Could not send a verification code."));
    }
    setBusy(false);
  }

  async function finishAccount() {
    const em = normEmail(email);
    const map = await loadAccounts();
    if (signup) {
      const s = crypto.getRandomValues(new Uint8Array(8));
      const salt = [...s].map((b) => b.toString(16).padStart(2, "0")).join("");
      map[em] = {
        email: em,
        salt,
        pass: await hashPass(salt, pass),
        name: name.trim(),
        nick: sanitizeNick(nick),
      };
      await saveAccounts(map);
      const rec = { email: em, name: map[em].name, nick: map[em].nick };
      await saveSession(rec);
      engine.enterSession(rec);
      return;
    }
    const rec = map[em];
    if (!rec) {
      setErr("No account for that email.");
      return;
    }
    const sess = { email: em, name: rec.name, nick: rec.nick };
    await saveSession(sess);
    engine.enterSession(sess);
  }

  async function confirmVerify() {
    const em = normEmail(email);
    if (!/^\d{6}$/.test(code.trim())) {
      setErr("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      if (!(await checkGmailCode(em, code))) {
        setErr("Code is wrong or expired. Resend and try again.");
        setBusy(false);
        return;
      }
      await finishAccount();
    } catch (e) {
      setErr(errMsg(e, "Could not finish verification."));
    }
    setBusy(false);
  }

  async function resend() {
    setBusy(true);
    setErr("");
    try {
      await issueGmailCode(normEmail(email));
    } catch (e) {
      setErr(errMsg(e, "Could not resend the code."));
    }
    setBusy(false);
  }

  return (
    <div className="auth-page" data-screen-label="00 Sign in">
      <div className="auth-brand">
        <img className="auth-neko" src="/neko/neko-classic.png" alt="" width={88} height={88} />
        <div className="auth-kicker">THE DAILY CHART GAME</div>
        <div className="auth-wordmark">TAPE</div>
      </div>
      <div className="auth-card">
        {step === "form" ? (
          <>
            <div className="auth-title">{signup ? "SIGN IN" : "LOGIN"}</div>

            <label className="auth-lab">
              Email
              <input
                className="auth-inp"
                type="email"
                autoCapitalize="none"
                autoCorrect="off"
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErr("");
                }}
              />
            </label>
            <label className="auth-lab">
              Password
              <input
                className="auth-inp"
                type="password"
                placeholder="••••••••"
                value={pass}
                onChange={(e) => {
                  setPass(e.target.value);
                  setErr("");
                }}
              />
            </label>
            {signup && (
              <>
                <label className="auth-lab">
                  Name
                  <input
                    className="auth-inp"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErr("");
                    }}
                  />
                </label>
                <label className="auth-lab">
                  Preferred nickname
                  <input
                    className="auth-inp"
                    type="text"
                    maxLength={14}
                    placeholder="KESTREL_88"
                    value={nick}
                    onChange={(e) => {
                      setNick(sanitizeNick(e.target.value));
                      setErr("");
                    }}
                  />
                </label>
              </>
            )}

            {err ? <p className="auth-err">{err}</p> : null}

            <button className="press auth-cta" type="button" disabled={busy} onClick={goVerify}>
              {signup ? "SIGN IN" : "LOGIN"}
            </button>

            <p className="auth-foot">
              {signup ? (
                <>
                  Already a user?{" "}
                  <button type="button" className="auth-link" onClick={() => switchMode("login")}>
                    LOGIN
                  </button>
                </>
              ) : (
                <>
                  New here?{" "}
                  <button type="button" className="auth-link" onClick={() => switchMode("signup")}>
                    SIGN IN
                  </button>
                </>
              )}
            </p>
            <button type="button" className="auth-textbtn" onClick={() => engine.setState({ view: "intro", tab: "play" })}>
              Back
            </button>
          </>
        ) : (
          <>
            <div className="auth-title">VERIFY</div>
            <p className="auth-lead">Two-step verification. We emailed a 6-digit code to {email}.</p>
            <label className="auth-lab">
              Email code
              <input
                className="auth-inp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setErr("");
                }}
              />
            </label>
            {err ? <p className="auth-err">{err}</p> : null}
            <button className="press auth-cta" type="button" disabled={busy} onClick={confirmVerify}>
              VERIFY
            </button>
            <button type="button" className="auth-textbtn" disabled={busy} onClick={resend}>
              Resend code
            </button>
            <p className="auth-foot">
              <button
                type="button"
                className="auth-link"
                onClick={() => {
                  setStep("form");
                  setCode("");
                  setErr("");
                }}
              >
                Back
              </button>
            </p>
          </>
        )}
      </div>
      <button type="button" className="guest-link" onClick={() => engine.continueGuest()}>
        Continue as guest
      </button>
    </div>
  );
}
