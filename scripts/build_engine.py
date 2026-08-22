from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
css = (root / "design" / "_css.css").read_text(encoding="utf-8")
css2 = re.sub(
    r'url\(\s*"([0-9a-f-]{36})"\s*\)',
    r'url("/fonts/\1.woff2")',
    css,
)
phone = """
html,body,#root{margin:0;padding:0;height:100%;height:100dvh;overflow:hidden;background:#05060B;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
:root{--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px)}
.stage{min-height:100%;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:16px;background:#05060B;font-family:'Manrope',system-ui,sans-serif}
.stage.native{padding:0}
.phone{position:relative;overflow:hidden;display:flex;flex-direction:column;background:#070910;color:#F0F4FF}
.phone.desktop{width:390px;height:844px;flex:none;border-radius:38px}
.phone.native{width:100%;height:100%;height:100dvh;max-height:100dvh;border-radius:0}
.bezel{width:390px;height:844px;flex:none;border-radius:46px;padding:9px;background:linear-gradient(160deg,#22283a,#0b0d14 40%,#191e2c);box-shadow:0 50px 110px -40px rgba(0,0,0,.95),0 0 0 1px rgba(221,231,255,.06)}
.statusbar{position:absolute;top:0;left:0;right:0;height:46px;z-index:80;display:flex;align-items:center;justify-content:space-between;padding:14px 26px 0;pointer-events:none}
.loadveil{position:absolute;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px;background:rgba(7,9,16,.92);text-align:center}
"""
(root / "src" / "tape.css").write_text(phone + "\n" + css2, encoding="utf-8")

logic = (root / "design" / "_logic.js").read_text(encoding="utf-8")
header = """// @ts-nocheck
/* Port of design/_logic.js (original TAPE export). */
import { buzzNative } from "../native/haptics";
import { warehouseChart } from "../data/session";

"""
logic = logic.replace(
    "buzz(ms) { if (this.state.cfg.haptics && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }",
    "buzz(ms) { if (this.state.cfg.haptics) { buzzNative(ms); if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } } }",
)
needle = """  buildSession() {
    return [[7, 'up', 0.7], [13, 'up', 1.0], [23, 'down', 0.9], [31, 'sideways', 0.8], [41, 'down', 1.2],
      [53, 'up', 1.1], [61, 'sideways', 1.5], [71, 'up', 1.3], [83, 'down', 1.6], [97, 'up', 0.6]]
      .map((a, i) => this.gen(a[0], a[1], a[2], i));
  }"""
insert = """  buildSession() {
    return [[7, 'up', 0.7], [13, 'up', 1.0], [23, 'down', 0.9], [31, 'sideways', 0.8], [41, 'down', 1.2],
      [53, 'up', 1.1], [61, 'sideways', 1.5], [71, 'up', 1.3], [83, 'down', 1.6], [97, 'up', 0.6]]
      .map((a, i) => this.gen(a[0], a[1], a[2], i));
  }
  async loadTape() {
    const gen = ++this.tapeGen;
    this.setState({ tapeLoading: true });
    const fallback = this.buildSession();
    try {
      const live = await warehouseChart(this.cfgNow, this.VIS, this.FUT, this);
      if (gen !== this.tapeGen) return;
      this.charts = fallback.map((fb, i) => live[i] || fb);
      const n = live.filter(Boolean).length;
      this.setState({ tapeLoading: false, tapeReady: n > 0 });
      if (n < 10) this.flash(n ? ('Loaded ' + n + '/10 live tapes') : 'Live tape failed — using backup');
    } catch (e) {
      if (gen !== this.tapeGen) return;
      this.charts = fallback;
      this.setState({ tapeLoading: false, tapeReady: false });
      this.flash('Live tape failed — using backup');
    }
  }"""
if needle not in logic:
    raise SystemExit("needle missing")
logic = logic.replace(needle, insert)
logic = logic.replace(
    "this.sp = { x: 0, y: 0 }; this.busy = false;",
    "this.sp = { x: 0, y: 0 }; this.busy = false; this.tapeGen = 0;",
)
logic = logic.replace(
    "askIn: 0, delConfirm: false, toast: '', plays: 0, coach: false",
    "askIn: 0, delConfirm: false, toast: '', plays: 0, coach: false, tapeLoading: false, tapeReady: false",
)
logic = logic.replace("class Component extends DCLogic {", "export class TapeEngine {")
logic = logic.replace(
    """  constructor(props) {
    super(props);""",
    """  constructor(props, onChange) {
    this.props = props || {};
    this.onChange = onChange || (() => {});""",
)
logic = logic.replace(
    """  flash(msg) {
    clearTimeout(this.tt);
    this.setState({ toast: msg });
    this.tt = setTimeout(() => this.setState({ toast: '' }), 2400);
  }""",
    """  setState(patch) {
    this.state = Object.assign({}, this.state, patch);
    this.onChange();
  }
  flash(msg) {
    clearTimeout(this.tt);
    this.setState({ toast: msg });
    this.tt = setTimeout(() => this.setState({ toast: '' }), 2400);
  }""",
)
logic = logic.replace(
    "this.setState({ cfg: cfg, round: 0, results: [], bank: this.START, reveal: 0 });",
    "this.setState({ cfg: cfg, round: 0, results: [], bank: this.START, reveal: 0, tapeLoading: true }); this.loadTape();",
)
(root / "src" / "game" / "engine.ts").write_text(header + logic, encoding="utf-8")
print("ok", (root / "src" / "game" / "engine.ts").stat().st_size)
print("css", (root / "src" / "tape.css").stat().st_size)
