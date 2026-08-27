import { prefGet, prefSet } from "./prefs";

const ACCOUNTS = "tape.accounts";
const SESSION = "tape.session";

export type Account = {
  email: string;
  salt: string;
  pass: string;
  name: string;
  nick: string;
};

export type Session = { email: string; name: string; nick: string; isGuest?: boolean };

function hex(buf: ArrayBuffer) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256(s: string) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}

export function normEmail(raw: string) {
  return raw.trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function sanitizeNick(raw: string) {
  return raw.trim().replace(/[^A-Za-z0-9_]/g, "").slice(0, 14);
}

export async function loadAccounts(): Promise<Record<string, Account>> {
  const raw = await prefGet(ACCOUNTS);
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function saveAccounts(map: Record<string, Account>) {
  await prefSet(ACCOUNTS, JSON.stringify(map));
}

export async function loadSession(): Promise<Session | null> {
  const raw = await prefGet(SESSION);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as Session;
    return s?.email ? s : null;
  } catch {
    return null;
  }
}

export async function saveSession(s: Session | null) {
  await prefSet(SESSION, s ? JSON.stringify(s) : "");
}

export async function hashPass(saltStr: string, pass: string) {
  return sha256(saltStr + ":" + pass);
}

async function authPost(path: string, payload: object) {
  const r = await fetch(path, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await r.json().catch(() => ({}))) as { ok?: boolean; errmsg?: string; emailed?: boolean };
  return { ok: r.ok && !!data.ok, status: r.status, errmsg: data.errmsg || "", emailed: data.emailed !== false };
}

export async function issueGmailCode(email: string) {
  const res = await authPost("/auth/send-code", { email });
  if (!res.ok) throw new Error(res.errmsg || "Could not send a verification email.");
  return { emailed: res.emailed };
}

export async function checkGmailCode(email: string, code: string) {
  const res = await authPost("/auth/verify-code", { email, code: String(code).trim() });
  return res.ok;
}

export async function updateNick(email: string, nick: string) {
  const map = await loadAccounts();
  if (!map[email]) return;
  map[email] = { ...map[email], nick };
  await saveAccounts(map);
  const sess = await loadSession();
  if (sess?.email === email) await saveSession({ ...sess, nick });
}
