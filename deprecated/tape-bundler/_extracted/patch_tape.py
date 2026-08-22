"""Strip bull/bear from TAPE template, add sign-in, repack www/index.html."""
from __future__ import annotations

import base64
import json
import re
from pathlib import Path

ROOT = Path(r"M:\Documents\chart_attack")
TEMPLATE = ROOT / "www" / "_extracted" / "template.html"
INDEX = ROOT / "www" / "index.html"
NEKO_UUID = "a8c3e1d0-7b24-4f91-9e6a-2c5d8f0b1a44"
FACE_BULL = "b29014f9-c474-4393-8d1d-b4907c219cd7"
FACE_BEAR = "22442aad-225b-405c-ad9d-4606b0921b91"

AUTH_SCREEN = r'''
      <sc-if value="{{ isAuth }}" hint-placeholder-val="{{ false }}">
        <div data-screen-label="00 Sign in" style="position:absolute;inset:0;display:flex;flex-direction:column;padding:62px 22px 22px;overflow-y:auto;background:radial-gradient(64% 42% at 16% 12%,rgba(53,227,155,.16),transparent 70%),radial-gradient(64% 42% at 88% 62%,rgba(138,156,255,.15),transparent 70%),#070910">
          <div style="display:flex;flex-direction:column;align-items:center;text-align:center">
            <div style="width:112px;height:112px;filter:drop-shadow(0 12px 20px rgba(0,0,0,.45))">
              <image-slot id="cs-neko-auth" src="a8c3e1d0-7b24-4f91-9e6a-2c5d8f0b1a44" shape="rect" fit="contain" style="width:112px;height:112px" placeholder="Neko"></image-slot>
            </div>
            <div style="font:800 10px 'Manrope';letter-spacing:.42em;color:#8892A6;margin-top:8px">THE DAILY CHART GAME</div>
            <div style="font:800 64px/.86 'Outfit';letter-spacing:-.045em;margin-top:8px;background:linear-gradient(96deg,#35E39B,#8A9CFF 52%,#FF5C7A);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent">TAPE</div>
            <div style="font:800 22px 'Outfit';letter-spacing:-.02em;margin-top:18px">{{ authTitle }}</div>
            <p style="font:400 12px/1.5 'Manrope';color:#8892A6;margin:6px 0 0;max-width:280px">Save your streak and tape name on this device.</p>
          </div>
          <label style="display:block;margin-top:22px;font:700 10px 'Manrope';letter-spacing:.16em;color:#66728A">EMAIL
            <input value="{{ authEmail }}" sc-camel-on-change="{{ onAuthEmail }}" sc-camel-type="email" sc-camel-auto-capitalize="none" sc-camel-auto-correct="off" placeholder="you@email.com" style="display:block;width:100%;margin-top:7px;padding:14px 16px;border-radius:16px;border:1.5px solid rgba(138,156,255,.35);background:#070910;font:500 15px 'Manrope';color:#F0F4FF;outline:none">
          </label>
          <label style="display:block;margin-top:12px;font:700 10px 'Manrope';letter-spacing:.16em;color:#66728A">PASSWORD
            <input value="{{ authPass }}" sc-camel-on-change="{{ onAuthPass }}" sc-camel-type="password" placeholder="••••••••" style="display:block;width:100%;margin-top:7px;padding:14px 16px;border-radius:16px;border:1.5px solid rgba(221,231,255,.12);background:#070910;font:500 15px 'Manrope';color:#F0F4FF;outline:none">
          </label>
          <sc-if value="{{ authErrOn }}" hint-placeholder-val="{{ false }}">
            <p style="font:600 11.5px 'Manrope';color:#FF5C7A;margin:10px 0 0">{{ authErr }}</p>
          </sc-if>
          <button class="press" sc-camel-on-click="{{ submitAuth }}" style="width:100%;margin-top:16px;border:0;cursor:pointer;padding:17px;border-radius:19px;font:700 15px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 16px 36px -14px rgba(138,156,255,.8)">{{ authSubmit }}</button>
          <button class="press" sc-camel-on-click="{{ toggleAuthMode }}" style="width:100%;margin-top:10px;border:0;cursor:pointer;padding:8px;font:600 12.5px 'Manrope';color:#A9B6FF;background:none">{{ authSwitch }}</button>
          <button class="press" sc-camel-on-click="{{ continueGuest }}" style="width:100%;margin-top:4px;border:1px solid rgba(221,231,255,.12);cursor:pointer;padding:14px;border-radius:18px;font:700 13px 'Manrope';color:#9AA6BD;background:rgba(13,17,25,.6)">Continue as guest</button>
          <p style="font:400 9.5px/1.5 'Manrope';color:#4E586D;text-align:center;margin:16px 0 0">Accounts stay on this device. A skill game — not investment advice.</p>
        </div>
      </sc-if>

'''

AUTH_METHODS = r'''
  loadAuth() {
    try {
      const raw = localStorage.getItem('tape.session');
      if (!raw) return { signedIn: false, isGuest: false, email: '' };
      const o = JSON.parse(raw);
      return { signedIn: !!o.signedIn, isGuest: !!o.isGuest, email: String(o.email || '') };
    } catch (e) { return { signedIn: false, isGuest: false, email: '' }; }
  }
  persistAuth(session) {
    try { localStorage.setItem('tape.session', JSON.stringify(session)); } catch (e) {}
  }
  accounts() {
    try { return JSON.parse(localStorage.getItem('tape.accounts') || '{}'); } catch (e) { return {}; }
  }
  saveAccounts(map) {
    try { localStorage.setItem('tape.accounts', JSON.stringify(map)); } catch (e) {}
  }
  finishAuth(email, isGuest) {
    const session = { signedIn: true, isGuest: !!isGuest, email: email || '' };
    this.persistAuth(session);
    this.setState({ signedIn: true, isGuest: !!isGuest, email: email || '', view: 'ready', tab: 'play', authErr: '', authPass: '' });
  }
  submitAuth() {
    const email = String(this.state.authEmail || '').trim().toLowerCase();
    const pass = String(this.state.authPass || '');
    if (!email || email.indexOf('@') < 1) { this.setState({ authErr: 'Enter a valid email.' }); return; }
    if (pass.length < 4) { this.setState({ authErr: 'Password must be at least 4 characters.' }); return; }
    const map = this.accounts();
    if (this.state.authMode === 'signup') {
      if (map[email]) { this.setState({ authErr: 'That email already has an account. Sign in instead.' }); return; }
      map[email] = { pass: pass, handle: this.state.handle || 'KESTREL_88' };
      this.saveAccounts(map);
      this.finishAuth(email, false);
      this.flash('Account created on this device');
      return;
    }
    const rec = map[email];
    if (!rec || rec.pass !== pass) { this.setState({ authErr: 'Email or password does not match.' }); return; }
    if (rec.handle) this.setState({ handle: rec.handle, handleDraft: rec.handle, handleSet: true });
    this.finishAuth(email, false);
    this.flash('Signed in');
  }
  continueGuest() { this.finishAuth('', true); this.flash('Playing as guest'); }
  signOut() {
    this.persistAuth({ signedIn: false, isGuest: false, email: '' });
    this.setState({ signedIn: false, isGuest: false, email: '', view: 'auth', tab: 'play', authPass: '', authErr: '', authMode: 'signin' });
  }

'''

ACCOUNT_ROW = r'''              <div style="display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08)">
                <span style="width:26px;height:26px;flex:none;border-radius:9px;background:rgba(138,156,255,.14);display:flex;align-items:center;justify-content:center;font:700 11px 'DM Mono';color:#A9B6FF">IN</span>
                <div style="flex:1;min-width:0">
                  <div style="font:700 12px 'Manrope'">{{ accountLabel }}</div>
                  <div style="font:400 10.5px 'Manrope';color:#8892A6">{{ accountSub }}</div>
                </div>
                <button class="press" sc-camel-on-click="{{ signOut }}" style="flex:none;cursor:pointer;padding:7px 12px;border-radius:99px;border:1px solid rgba(221,231,255,.12);background:#111622;font:700 10px 'Manrope';color:#9AA6BD">Sign out</button>
              </div>
'''


def replace_json_script(html: str, typ: str, value) -> str:
    pattern = rf'(<script type="{re.escape(typ)}">)(.*?)(</script>)'
    dumped = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    new_html, n = re.subn(pattern, lambda m: m.group(1) + dumped + m.group(3), html, count=1, flags=re.S)
    if n != 1:
        raise SystemExit(f"failed to replace {typ}: {n}")
    return new_html


def main() -> None:
    t = TEMPLATE.read_text(encoding="utf-8")

    t, n = re.subn(
        r'\n      <sc-if value="\{\{ isIntro \}}" hint-placeholder-val="\{\{ false \}}">.*?</sc-if>\s*\n\s*\n',
        "\n" + AUTH_SCREEN,
        t,
        count=1,
        flags=re.S,
    )
    if n != 1:
        raise SystemExit(f"intro block replace failed: {n}")

    t = t.replace("@keyframes fa{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}\n", "")
    t = t.replace("@keyframes fb{0%,100%{transform:translateY(-7px)}50%{transform:translateY(0)}}\n", "")
    t = t.replace(".fa{animation:fa 3.8s ease-in-out infinite}\n", "")
    t = t.replace(".fb{animation:fb 3.8s ease-in-out infinite}\n", "")

    t = t.replace(FACE_BULL, NEKO_UUID)
    t = t.replace(FACE_BEAR, NEKO_UUID)

    t = t.replace("{{ sealBull }}", "{{ sealUp }}")
    t = t.replace("{{ sealBear }}", "{{ sealDown }}")
    t = t.replace("{{ wasBull }}", "{{ wasLong }}")
    t = t.replace("{{ wasBear }}", "{{ wasShort }}")

    t = t.replace(
        "    if (pk.arch === 'Momentum run') return pk.outcome === 'Long' ? 'Bull Flag' : 'Bear Flag';\n"
        "    if (pk.arch === 'Range squeeze') return 'Coil Break';\n"
        "    if (pk.arch === 'Shakeout reversal') return pk.outcome === 'Long' ? 'Spring Trap' : 'Bull Trap';",
        "    if (pk.arch === 'Momentum run') return pk.outcome === 'Long' ? 'Trend Flag' : 'Breakdown Flag';\n"
        "    if (pk.arch === 'Range squeeze') return 'Coil Break';\n"
        "    if (pk.arch === 'Shakeout reversal') return pk.outcome === 'Long' ? 'Spring Trap' : 'Failed Break';",
    )

    t = t.replace("bull: '#35E39B', bear: '#FF5C7A'", "up: '#35E39B', down: '#FF5C7A'")
    t = t.replace("C.bull", "C.up")
    t = t.replace("C.bear", "C.down")
    t = t.replace("sealBull:", "sealUp:")
    t = t.replace("sealBear:", "sealDown:")
    t = t.replace("wasBull:", "wasLong:")
    t = t.replace("wasBear:", "wasShort:")

    t = t.replace(
        ',&quot;skipIntro&quot;:{&quot;editor&quot;:&quot;boolean&quot;,&quot;default&quot;:true,&quot;tsType&quot;:&quot;boolean&quot;,&quot;section&quot;:&quot;Ladder&quot;}',
        "",
    )

    t = t.replace(
        "    this.applyCfg(cfg);\n    this.state = {\n      view: 'ready', tab: 'play', phase: 'observe',",
        "    this.applyCfg(cfg);\n    const auth = this.loadAuth();\n    this.state = {\n      view: auth.signedIn ? 'ready' : 'auth', tab: 'play', phase: 'observe',",
    )
    t = t.replace(
        "      handleSet: true, handle: 'KESTREL_88', handleDraft: 'KESTREL_88',\n"
        "      gcOn: false, gcSheet: false, backedUp: false, saveDeclined: false,\n"
        "      askIn: 0, delConfirm: false, toast: '', plays: 0, coach: false",
        "      handleSet: true, handle: 'KESTREL_88', handleDraft: 'KESTREL_88',\n"
        "      gcOn: false, gcSheet: false, backedUp: false, saveDeclined: false,\n"
        "      askIn: 0, delConfirm: false, toast: '', plays: 0, coach: false,\n"
        "      signedIn: !!auth.signedIn, isGuest: !!auth.isGuest, email: auth.email || '',\n"
        "      authEmail: auth.email || '', authPass: '', authMode: 'signin', authErr: ''",
    )

    t = t.replace(
        "  flash(msg) {\n    clearTimeout(this.tt);\n    this.setState({ toast: msg });\n    this.tt = setTimeout(() => this.setState({ toast: '' }), 2400);\n  }\n",
        "  flash(msg) {\n    clearTimeout(this.tt);\n    this.setState({ toast: msg });\n    this.tt = setTimeout(() => this.setState({ toast: '' }), 2400);\n  }\n" + AUTH_METHODS,
    )

    t = t.replace(
        "      isIntro: s.tab === 'play' && s.view === 'intro',\n",
        "      isAuth: s.view === 'auth',\n",
    )
    t = t.replace(
        "      needHandle: !s.handleSet && (s.view === 'ready' || s.view === 'intro'),",
        "      needHandle: !s.handleSet && s.view === 'ready',",
    )
    t = t.replace(
        "      navOn: !isRun && !(s.tab === 'play' && (s.view === 'intro' || s.view === 'howto' || s.view === 'setup')),",
        "      navOn: !isRun && s.view !== 'auth' && !(s.tab === 'play' && (s.view === 'howto' || s.view === 'setup')),",
    )

    auth_bind = """      isAuth: s.view === 'auth',
      authTitle: s.authMode === 'signup' ? 'Create account' : 'Welcome back',
      authSubmit: s.authMode === 'signup' ? 'Create account' : 'Sign in',
      authSwitch: s.authMode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account',
      authErrOn: !!s.authErr, authErr: s.authErr,
      authEmail: s.authEmail, authPass: s.authPass,
      onAuthEmail: e => this.setState({ authEmail: e.target.value, authErr: '' }),
      onAuthPass: e => this.setState({ authPass: e.target.value, authErr: '' }),
      toggleAuthMode: () => this.setState({ authMode: s.authMode === 'signup' ? 'signin' : 'signup', authErr: '' }),
      submitAuth: () => this.submitAuth(),
      continueGuest: () => this.continueGuest(),
      signOut: () => this.signOut(),
      accountLabel: s.isGuest || !s.email ? 'Guest' : s.email,
      accountSub: s.isGuest || !s.email ? 'Playing without an account' : 'Signed in on this device',
"""
    t = t.replace("      isAuth: s.view === 'auth',\n", auth_bind, 1)

    t = t.replace(
        '            <div style="font:800 8.5px \'Manrope\';letter-spacing:.2em;color:#66728A;margin-bottom:8px">ACCOUNT &amp; BACKUP</div>\n            <div style="display:flex;flex-direction:column;gap:7px">\n',
        '            <div style="font:800 8.5px \'Manrope\';letter-spacing:.2em;color:#66728A;margin-bottom:8px">ACCOUNT &amp; BACKUP</div>\n            <div style="display:flex;flex-direction:column;gap:7px">\n' + ACCOUNT_ROW,
    )

    leftover = []
    for needle in ("Bull", "Bear", "bull", "bear", FACE_BULL, FACE_BEAR, "isIntro", "skipIntro"):
        if needle in t:
            leftover.append((needle, t.count(needle)))
    if leftover:
        raise SystemExit(f"leftover evidence: {leftover}")

    TEMPLATE.write_text(t, encoding="utf-8")

    html = INDEX.read_text(encoding="utf-8")
    man_m = re.search(r'<script type="__bundler/manifest">(.*?)</script>', html, re.S)
    manifest = json.loads(man_m.group(1).strip())
    for uid in (FACE_BULL, FACE_BEAR):
        manifest.pop(uid, None)
    if NEKO_UUID not in manifest:
        png = (ROOT / "www" / "neko" / "neko-classic.png").read_bytes()
        manifest[NEKO_UUID] = {
            "mime": "image/png",
            "compressed": False,
            "data": base64.b64encode(png).decode("ascii"),
        }
    html = replace_json_script(html, "__bundler/manifest", manifest)
    html = replace_json_script(html, "__bundler/template", t)
    INDEX.write_text(html, encoding="utf-8")
    print("packed", INDEX.stat().st_size)
    print("neko refs", html.count(NEKO_UUID))
    print("face leftovers", html.count(FACE_BULL) + html.count(FACE_BEAR))


if __name__ == "__main__":
    main()
