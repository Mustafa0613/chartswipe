/* generated from design/tape-template.html — do not hand-edit the markup dump */
import type { CSSProperties, ReactNode } from "react";

export function st(s: string): CSSProperties {
  const o: Record<string, string> = {};
  for (const part of s.split(";")) {
    const i = part.indexOf(":");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k) continue;
    const v = part.slice(i + 1).trim();
    const camel = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    o[camel] = v;
  }
  return o as CSSProperties;
}

export function art(id: string) {
  return "/art/" + id + ".png";
}

export function Screens({ v }: { v: any }): ReactNode {
  return (
    <>
{v.isIntro && (
        <div data-screen-label="01 Splash" style={st("position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:62px 24px 22px;overflow:hidden;background:radial-gradient(64% 42% at 16% 12%,rgba(53,227,155,.16),transparent 70%),radial-gradient(64% 42% at 88% 62%,rgba(255,92,122,.15),transparent 70%),radial-gradient(90% 50% at 50% 108%,rgba(138,156,255,.14),transparent 66%)")}>

          <svg viewBox="0 0 390 120" width="150%" style={st("position:absolute;left:-25%;bottom:126px;opacity:.14;pointer-events:none")} preserveAspectRatio="none">
            <g stroke="#F0F4FF" strokeWidth="3">
              <line x1="14" y1="70" x2="14" y2="104" /><line x1="38" y1="52" x2="38" y2="96" />
              <line x1="62" y1="60" x2="62" y2="88" /><line x1="86" y1="34" x2="86" y2="78" />
              <line x1="110" y1="44" x2="110" y2="82" /><line x1="134" y1="26" x2="134" y2="66" />
              <line x1="158" y1="38" x2="158" y2="74" /><line x1="182" y1="18" x2="182" y2="58" />
              <line x1="206" y1="30" x2="206" y2="70" /><line x1="230" y1="46" x2="230" y2="86" />
              <line x1="254" y1="24" x2="254" y2="64" /><line x1="278" y1="40" x2="278" y2="80" />
              <line x1="302" y1="14" x2="302" y2="54" /><line x1="326" y1="32" x2="326" y2="72" />
              <line x1="350" y1="20" x2="350" y2="60" /><line x1="374" y1="8" x2="374" y2="48" />
            </g>
          </svg>

          <div className="ti" style={st("position:relative;text-align:center")}>
            <div style={st("font:800 10px 'Manrope';letter-spacing:.42em;color:#8892A6")}>THE DAILY CHART GAME</div>
            <div style={st("font:800 22px/1 'Outfit';letter-spacing:.34em;margin:16px 0 0;padding-left:.34em;color:#8892A6")}>READ THE</div>
            <div style={st("font:800 94px/.86 'Outfit';letter-spacing:-.045em;margin-top:4px;background:linear-gradient(96deg,#35E39B,#8A9CFF 52%,#FF5C7A);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent")}>TAPE</div>
            <div style={st("display:flex;align-items:center;justify-content:center;gap:7px;margin-top:16px")}>
              <span style={st("display:flex;align-items:center;gap:5px;padding:6px 11px;border-radius:99px;background:rgba(253,186,77,.13);border:1px solid rgba(253,186,77,.32);font:700 10.5px 'Manrope';color:#FDBA4D")}>🔥 4-day streak</span>
              <span style={st("display:flex;align-items:center;gap:6px;padding:6px 11px;border-radius:99px;background:rgba(13,17,25,.7);border:1px solid rgba(221,231,255,.1);font:700 10.5px 'Manrope';color:#9AA6BD")}><span className="gl" style={st("width:6px;height:6px;border-radius:99px;background:#35E39B;box-shadow:0 0 8px #35E39B;display:block")}></span>2,481 reading now</span>
            </div>
          </div>

          <div style={st("position:relative;margin:auto 0;width:100%")}><div style={st("position:relative;width:100%;display:flex;flex-direction:column;align-items:center")}>
            <div style={st("position:relative;width:100%;max-width:340px;display:flex;align-items:flex-end;justify-content:center;gap:4px;margin-top:14px")}>
              <div className="fa" style={st("width:158px;height:198px;filter:drop-shadow(0 14px 24px rgba(0,0,0,.6))")}>
                <img id="cs-bull-art" src={art("1fb77dc7-671c-456a-b13c-84cb2852d3cf")} style={st("width:158px;height:198px")} alt="" />
              </div>
              <div className="fb" style={st("width:158px;height:198px;filter:drop-shadow(0 14px 24px rgba(0,0,0,.6))")}>
                <img id="cs-bear-art" src={art("1c373f45-34eb-44c0-898e-dacd5b745f13")} style={st("width:158px;height:198px")} alt="" />
              </div>
            </div>

          <p style={st("position:relative;font:400 14px/1.55 'Manrope';color:#C6CFE0;text-align:center;margin:26px 6px 0;text-wrap:pretty")}>Ten real charts. One call each.<br /><span style={st("color:#8892A6")}>Swipe up for the bulls, down for the bears.</span></p></div></div>

          <div style={st("width:100%;position:relative")}>
            <div style={st("display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:11px")}>
              <span style={st("width:5px;height:5px;border-radius:99px;background:#B6A2FF;display:block")}></span>
              <span style={st("font:500 9.5px 'DM Mono';letter-spacing:.06em;color:#8892A6")}>{v.cfgSummary}</span>
            </div>
            <button className="press" onClick={v.goSignIn} style={st("width:100%;border:0;cursor:pointer;padding:19px;border-radius:22px;font:800 17px 'Outfit';letter-spacing:.02em;color:#080A0F;background:linear-gradient(140deg,#B9C4FF,#8A9CFF 60%,#7C8CFF);box-shadow:0 20px 44px -14px rgba(138,156,255,.85),inset 0 1px rgba(255,255,255,.4)")}>SIGN IN</button>
            <button className="press" onClick={v.goLogin} style={st("width:100%;margin-top:10px;border:1px solid rgba(221,231,255,.13);cursor:pointer;padding:16px;border-radius:20px;font:800 16px 'Outfit';letter-spacing:.02em;color:#F0F4FF;background:rgba(13,17,25,.6)")}>LOGIN</button>
            <button className="press" onClick={v.goHowto} style={st("width:100%;margin-top:10px;border:1px solid rgba(221,231,255,.13);cursor:pointer;padding:14px;border-radius:18px;font:700 13px 'Manrope';color:#9AA6BD;background:rgba(13,17,25,.6)")}>How to play</button>
            <p style={st("font:400 9.5px/1.55 'Manrope';color:#4E586D;text-align:center;margin:13px 0 0")}>Real historical price action, anonymized until you call · AlgoBrute Datamart<br />A skill game — not investment advice.</p>
            <button type="button" className="press guest-link" onClick={v.goGuest}>Continue as guest</button>
          </div>
        </div>
      )}

      {v.needHandle && (
            <div style={st("position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(4,6,11,.82)")}>
              <div className="sheet" style={st("padding:20px 20px 26px;border-radius:28px 28px 0 0;background:linear-gradient(180deg,#131A2A,#0A0D16 42%);border-top:1px solid rgba(221,231,255,.12);box-shadow:0 -26px 60px -18px rgba(0,0,0,.95)")}>
                <div style={st("font:800 8.5px 'Manrope';letter-spacing:.24em;color:#B6A2FF")}>NICKNAME</div>
                <div style={st("font:800 23px 'Outfit';letter-spacing:-.02em;margin-top:5px")}>Preferred nickname</div>
                <p style={st("font:400 11.5px/1.55 'Manrope';color:#8892A6;margin:5px 0 0;text-wrap:pretty")}>It's what the leaderboard calls you.</p>
                <div style={st("display:flex;align-items:center;gap:8px;margin-top:14px")}>
                  <div style={st("flex:1;min-width:0;display:flex;align-items:center;gap:9px;padding:4px 12px 4px 14px;border-radius:16px;background:#070910;border:1.5px solid rgba(138,156,255,.4)")}>
                    <input value={v.handleDraft} onChange={v.onHandleInput} maxLength="14" spellCheck={false} style={st("flex:1;min-width:0;background:none;border:0;outline:none;font:500 17px 'DM Mono';letter-spacing:.02em;color:#F0F4FF;padding:12px 0")} />
                    <span style={st("font:500 9.5px 'DM Mono';color:#4E586D;flex:none")}>{v.handleLeft}</span>
                  </div>
                  <button className="press" onClick={v.shuffleHandle} title="Suggest another" style={st("flex:none;width:48px;height:48px;cursor:pointer;border-radius:15px;border:1px solid rgba(221,231,255,.12);background:#0D1119;font:400 17px 'Manrope';color:#9AA6BD;line-height:1")}>↻</button>
                </div>
                <button className="press" onClick={v.acceptHandle} style={st("width:100%;margin-top:14px;border:0;cursor:pointer;padding:16px;border-radius:19px;font:700 15px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 16px 36px -14px rgba(138,156,255,.8)")}>Save {v.handleDraft}</button>
              </div>
            </div>
          )}


      {v.isSetup && (
        <div data-screen-label="01c Setup" className="fu" style={st("flex:1;display:block;padding:56px 20px 20px;overflow-y:auto;overflow-x:hidden")}>
          <div style={st("display:flex;align-items:center;gap:12px;flex:none")}>
            <button className="press" onClick={v.backSplash} style={st("width:30px;height:30px;flex:none;border-radius:10px;border:1px solid rgba(221,231,255,.12);background:#0D1119;color:#9AA6BD;cursor:pointer;font:400 15px 'Manrope';line-height:1")}>←</button>
            <div>
              <div style={st("font:800 20px 'Outfit';letter-spacing:-.02em")}>Game setup</div>
              <div style={st("font:400 10.5px 'Manrope';color:#66728A;margin-top:1px")}>Applies from your next run</div>
            </div>
          </div>

          <div style={st("font:800 9px 'Manrope';letter-spacing:.24em;color:#66728A;margin:20px 0 8px")}>DIFFICULTY</div>
          <div style={st("display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px")}>
            {v.diffOpts.map((d, _i) => (
              <button className="press" onClick={d.on} style={st(`cursor:pointer;padding:13px 4px;border-radius:16px;background:${d.bg};border:1.5px solid ${d.bd};display:flex;flex-direction:column;align-items:center;gap:3px`)}>
                <span style={st(`font:700 12.5px 'Outfit';letter-spacing:.07em;color:${d.fg}`)}>{d.l}</span>
                <span style={st(`font:500 8.5px 'DM Mono';color:${d.sub}`)}>{d.s}</span>
              </button>
            ))}
          </div>
          <div style={st("margin-top:9px;border-radius:16px;padding:12px 14px;background:#0D1119;border:1px solid rgba(221,231,255,.08);display:flex;flex-direction:column;gap:9px")}>
            {v.diffRows.map((r, _i) => (
              <div style={st("display:flex;align-items:center;gap:10px")}>
                <span style={st("font:800 8px 'Manrope';letter-spacing:.16em;color:#66728A;width:58px;flex:none")}>{r.l}</span>
                <span style={st("flex:1;min-width:0;font:400 10.5px 'Manrope';color:#9AA6BD")}>{r.s}</span>
                <span style={st(`font:700 10.5px 'DM Mono';color:${r.c};flex:none`)}>{r.v}</span>
              </div>
            ))}
          </div>

          <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin:20px 0 8px")}>
            <span style={st("font:800 9px 'Manrope';letter-spacing:.24em;color:#66728A")}>HORIZON</span>
            <span style={st("font:400 9.5px 'Manrope';color:#4E586D")}>bars past the cut you're calling</span>
          </div>
          <div style={st("display:flex;gap:7px")}>
            {v.horizonOpts.map((o, _i) => (
              <button className="press" onClick={o.on} style={st(`flex:1;cursor:pointer;padding:11px 0;border-radius:14px;background:${o.bg};border:1.5px solid ${o.bd};display:flex;flex-direction:column;align-items:center;gap:2px`)}>
                <span style={st(`font:700 13px 'DM Mono';letter-spacing:-.02em;color:${o.fg}`)}>{o.l}</span>
                <span style={st(`font:400 8.5px 'Manrope';color:${o.sub}`)}>{o.s}</span>
              </button>
            ))}
          </div>

          <div style={st("font:800 9px 'Manrope';letter-spacing:.24em;color:#66728A;margin:18px 0 8px")}>TIMEFRAME</div>
          <div style={st("display:flex;gap:7px")}>
            {v.tfOpts.map((o, _i) => (
              <button className="press" onClick={o.on} style={st(`flex:1;cursor:pointer;padding:11px 0;border-radius:14px;background:${o.bg};border:1.5px solid ${o.bd};display:flex;flex-direction:column;align-items:center;gap:2px`)}>
                <span style={st(`font:700 12.5px 'DM Mono';color:${o.fg}`)}>{o.l}</span>
                <span style={st(`font:400 8.5px 'Manrope';color:${o.sub}`)}>{o.s}</span>
              </button>
            ))}
          </div>
          <div style={st("margin-top:9px;border-radius:14px;padding:11px 13px;background:rgba(138,156,255,.08);border:1px solid rgba(138,156,255,.22);display:flex;align-items:center;gap:9px")}>
            <span className="gl" style={st("width:6px;height:6px;flex:none;border-radius:99px;background:#8A9CFF;box-shadow:0 0 10px #8A9CFF;display:block")}></span>
            <span style={st("font:400 11px 'Manrope';color:#C6CFE0")}>{v.windowLine}</span>
          </div>

          <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin:20px 0 8px")}>
            <span style={st("font:800 9px 'Manrope';letter-spacing:.24em;color:#66728A")}>UNIVERSE</span>
            <span style={st("font:500 9.5px 'DM Mono';color:#B6A2FF")}>{v.matchLabel}</span>
          </div>
          <div style={st("display:flex;flex-wrap:wrap;gap:6px")}>
            {v.sectorOpts.map((o, _i) => (
              <button className="press" onClick={o.on} style={st(`cursor:pointer;padding:7px 11px;border-radius:99px;background:${o.bg};border:1px solid ${o.bd};font:700 10.5px 'Manrope';color:${o.fg}`)}>{o.l}</button>
            ))}
          </div>
          <div style={st("font:800 8px 'Manrope';letter-spacing:.18em;color:#66728A;margin:13px 0 7px")}>MARKET CAP</div>
          <div style={st("display:flex;flex-wrap:wrap;gap:6px")}>
            {v.capOpts.map((o, _i) => (
              <button className="press" onClick={o.on} style={st(`cursor:pointer;padding:7px 11px;border-radius:99px;background:${o.bg};border:1px solid ${o.bd};font:700 10.5px 'Manrope';color:${o.fg}`)}>{o.l}</button>
            ))}
          </div>
          <div style={st("font:800 8px 'Manrope';letter-spacing:.18em;color:#66728A;margin:13px 0 7px")}>INSTRUMENT</div>
          <div style={st("display:flex;gap:7px")}>
            {v.typeOpts.map((o, _i) => (
              <button className="press" onClick={o.on} style={st(`flex:1;cursor:pointer;padding:10px 0;border-radius:13px;background:${o.bg};border:1.5px solid ${o.bd};font:700 11px 'Manrope';color:${o.fg}`)}>{o.l}</button>
            ))}
          </div>
          <p style={st("font:400 10px/1.5 'Manrope';color:#4E586D;margin:9px 0 0")}>Filters are cosmetic — ranked scoring is unchanged whichever slice you play.</p>

          <div style={st("font:800 9px 'Manrope';letter-spacing:.24em;color:#66728A;margin:20px 0 8px")}>WAGERING</div>
          <button className="press" onClick={v.toggleAuto} style={st("width:100%;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08);text-align:left")}>
            <span style={st("display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0")}>
              <span style={st("font:700 12px 'Manrope';color:#F0F4FF")}>Quick-call wager</span>
              <span style={st("font:400 10px 'Manrope';color:#66728A")}>A short flick stakes this fixed size. Pull further to size it yourself.</span>
            </span>
            <span style={st(`width:38px;height:22px;flex:none;border-radius:99px;background:${v.autoBg};border:1px solid ${v.autoBd};position:relative;display:block;transition:background .18s`)}>
              <span style={st(`position:absolute;top:2px;left:${v.autoX};width:16px;height:16px;border-radius:99px;background:${v.autoKnob};transition:left .18s;display:block`)}></span>
            </span>
          </button>
          <div style={st(`display:flex;gap:7px;margin-top:8px;opacity:${v.sizeOp}`)}>
            {v.sizeOpts.map((o, _i) => (
              <button className="press" onClick={o.on} style={st(`flex:1;cursor:pointer;padding:10px 0;border-radius:13px;background:${o.bg};border:1.5px solid ${o.bd};display:flex;flex-direction:column;align-items:center;gap:2px`)}>
                <span style={st(`font:700 12.5px 'DM Mono';color:${o.fg}`)}>{o.l}</span>
                <span style={st(`font:400 8.5px 'Manrope';color:${o.sub}`)}>{o.s}</span>
              </button>
            ))}
          </div>

          <div style={st("font:800 9px 'Manrope';letter-spacing:.24em;color:#66728A;margin:20px 0 8px")}>FEEL</div>
          <div style={st("display:flex;flex-direction:column;gap:8px")}>
            <button className="press" onClick={v.toggleSound} style={st("width:100%;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08);text-align:left")}>
              <span style={st("display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0")}>
                <span style={st("font:700 12px 'Manrope';color:#F0F4FF")}>Sound</span>
                <span style={st("font:400 10px 'Manrope';color:#66728A")}>Arm tone and resolve chime</span>
              </span>
              <span style={st(`width:38px;height:22px;flex:none;border-radius:99px;background:${v.soundBg};border:1px solid ${v.soundBd};position:relative;display:block;transition:background .18s`)}>
                <span style={st(`position:absolute;top:2px;left:${v.soundX};width:16px;height:16px;border-radius:99px;background:${v.soundKnob};transition:left .18s;display:block`)}></span>
              </span>
            </button>
            <button className="press" onClick={v.toggleHaptics} style={st("width:100%;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08);text-align:left")}>
              <span style={st("display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0")}>
                <span style={st("font:700 12px 'Manrope';color:#F0F4FF")}>Haptics</span>
                <span style={st("font:400 10px 'Manrope';color:#66728A")}>Buzz when a call arms and lands</span>
              </span>
              <span style={st(`width:38px;height:22px;flex:none;border-radius:99px;background:${v.hapBg};border:1px solid ${v.hapBd};position:relative;display:block;transition:background .18s`)}>
                <span style={st(`position:absolute;top:2px;left:${v.hapX};width:16px;height:16px;border-radius:99px;background:${v.hapKnob};transition:left .18s;display:block`)}></span>
              </span>
            </button>
          </div>

          <div style={st("margin:18px 0 0;border-radius:15px;padding:12px 14px;background:rgba(182,162,255,.06);border:1px solid rgba(182,162,255,.18)")}>
            <div style={st("font:800 8px 'Manrope';letter-spacing:.2em;color:#B6A2FF;margin-bottom:5px")}>DATA SOURCE</div>
            <p style={st("font:400 10.5px/1.55 'Manrope';color:#9AA6BD;margin:0;text-wrap:pretty")}>Charts, indicators and reveals are pulled from the <span style={st("color:#C6CFE0")}>AlgoBrute datamart</span> — real historical OHLCV with precomputed EMA, Bollinger, RSI, MACD and volume across the full ticker universe. Names stay masked until your call lands.</p>
          </div>

          <div style={st("margin-top:16px;flex:none")}>
            <button className="press" onClick={v.savePlay} style={st("width:100%;border:0;cursor:pointer;padding:16px;border-radius:19px;font:700 15px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 16px 36px -14px rgba(138,156,255,.8)")}>Save &amp; play</button>
          </div>
        </div>
      )}

      {v.isHowto && (
        <div data-screen-label="01b How to play" className="fu" style={st("flex:1;display:flex;flex-direction:column;padding:56px 22px 22px;overflow-y:auto;overflow-x:hidden")}>
          <div style={st("display:flex;align-items:center;gap:12px")}>
            <button className="press" onClick={v.backSplash} style={st("width:30px;height:30px;flex:none;border-radius:10px;border:1px solid rgba(221,231,255,.12);background:#0D1119;color:#9AA6BD;cursor:pointer;font:400 15px 'Manrope';line-height:1")}>←</button>
            <div style={st("font:800 20px 'Outfit';letter-spacing:-.02em")}>How to play</div>
          </div>

          <div style={st("margin-top:18px;border-radius:22px;padding:18px 16px 20px;background:linear-gradient(150deg,rgba(255,255,255,.05),rgba(255,255,255,0) 40%),#111622;border:1px solid rgba(221,231,255,.09)")}>
            <div style={st("font:800 9.5px 'Manrope';letter-spacing:.24em;color:#66728A;margin-bottom:10px")}>THE GESTURE</div>
            <div style={st("position:relative;height:172px;display:flex;align-items:center;justify-content:center;overflow:hidden")}>
              <div style={st("position:absolute;top:14px;bottom:14px;width:1px;background:linear-gradient(180deg,rgba(53,227,155,.35),rgba(221,231,255,.05),rgba(255,92,122,.35))")}></div>
              <div style={st("position:absolute;left:16px;right:16px;height:1px;background:linear-gradient(90deg,rgba(253,186,77,.3),rgba(221,231,255,.05),rgba(253,186,77,.3))")}></div>
              <span className="glL" style={st("position:absolute;top:0;left:50%;transform:translateX(-50%);font:800 10px 'Outfit';letter-spacing:.14em;color:#35E39B")}>▲ LONG</span>
              <span className="glS" style={st("position:absolute;bottom:0;left:50%;transform:translateX(-50%);font:800 10px 'Outfit';letter-spacing:.14em;color:#FF5C7A")}>▼ SHORT</span>
              <span className="glK" style={st("position:absolute;left:0;top:50%;transform:translateY(-50%);font:800 10px 'Outfit';letter-spacing:.14em;color:#FDBA4D")}>◀ ASIDE</span>
              <span className="glK" style={st("position:absolute;right:0;top:50%;transform:translateY(-50%);font:800 10px 'Outfit';letter-spacing:.14em;color:#FDBA4D")}>ASIDE ▶</span>

              <span className="gpullU" style={st("position:absolute;left:50%;bottom:50%;width:2px;margin-left:-1px;border-radius:2px;background:linear-gradient(0deg,rgba(53,227,155,0),rgba(53,227,155,.75));display:block")}></span>
              <span className="gpullD" style={st("position:absolute;left:50%;top:50%;width:2px;margin-left:-1px;border-radius:2px;background:linear-gradient(180deg,rgba(255,92,122,0),rgba(255,92,122,.75));display:block")}></span>

              <div className="gcard" style={st("position:relative")}>
                <div className="gfx" style={st("width:60px;height:42px;border-radius:10px;background:#1A2130;border:1.5px solid rgba(221,231,255,.16);display:flex;align-items:flex-end;justify-content:center;gap:3px;padding:8px 0 9px")}>
                  <span style={st("width:2px;height:13px;background:#35E39B;border-radius:1px;display:block")}></span>
                  <span style={st("width:2px;height:21px;background:#35E39B;border-radius:1px;display:block")}></span>
                  <span style={st("width:2px;height:9px;background:#FF5C7A;border-radius:1px;display:block")}></span>
                  <span style={st("width:2px;height:17px;background:#35E39B;border-radius:1px;display:block")}></span>
                </div>
              </div>
            </div>

            <div style={st("margin-top:2px")}>
              <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin-bottom:5px")}>
                <span style={st("font:800 8px 'Manrope';letter-spacing:.2em;color:#66728A")}>CONVICTION</span>
                <span style={st("position:relative;display:block;height:13px;flex:1;min-width:0")}>
                  <span className="gtL" style={st("position:absolute;right:0;top:0;font:500 11px 'DM Mono';color:#35E39B;white-space:nowrap")}>$1,240 at risk · 12%</span>
                  <span className="gtS" style={st("position:absolute;right:0;top:0;font:500 11px 'DM Mono';color:#FF5C7A;white-space:nowrap")}>$2,480 at risk · 25%</span>
                  <span className="gtK" style={st("position:absolute;right:0;top:0;font:500 11px 'DM Mono';color:#FDBA4D;white-space:nowrap")}>nothing at risk</span>
                </span>
              </div>
              <div style={st("position:relative;height:7px;border-radius:99px;background:rgba(26,33,48,.9);overflow:hidden")}>
                <span className="gmL" style={st("position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,rgba(53,227,155,.5),#35E39B);display:block")}></span>
                <span className="gmS" style={st("position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,rgba(255,92,122,.5),#FF5C7A);display:block")}></span>
              </div>
            </div>
            <p style={st("font:400 12px/1.55 'Manrope';color:#9AA6BD;margin:12px 0 0;text-align:center")}>Drag anywhere on the tape. <span style={st("color:#F0F4FF;font-weight:700")}>How far you pull is how much you wager.</span></p>
          </div>

          <div style={st("display:flex;flex-direction:column;gap:10px;margin-top:16px")}>
            <div style={st("display:flex;gap:13px;align-items:flex-start;padding:13px 15px;border-radius:16px;background:rgba(138,156,255,.07);border:1px solid rgba(138,156,255,.18)")}>
              <span style={st("font:500 12px 'DM Mono';color:#8A9CFF;flex:none;width:16px")}>01</span>
              <div><div style={st("font:700 12.5px 'Manrope'")}>One bank, ten rounds</div><div style={st("font:400 11.5px/1.5 'Manrope';color:#9AA6BD;margin-top:2px")}>Start at $10,000. Win and it compounds. The floor you must risk climbs every round.</div></div>
            </div>
            <div style={st("display:flex;gap:13px;align-items:flex-start;padding:13px 15px;border-radius:16px;background:rgba(253,186,77,.06);border:1px solid rgba(253,186,77,.18)")}>
              <span style={st("font:500 12px 'DM Mono';color:#FDBA4D;flex:none;width:16px")}>02</span>
              <div><div style={st("font:700 12.5px 'Manrope'")}>No trade is a trade</div><div style={st("font:400 11.5px/1.5 'Manrope';color:#9AA6BD;margin-top:2px")}>Swipe sideways to sit out. Bank untouched, round burned. Unreadable charts exist.</div></div>
            </div>
            <div style={st("display:flex;gap:13px;align-items:flex-start;padding:13px 15px;border-radius:16px;background:rgba(255,92,122,.06);border:1px solid rgba(255,92,122,.18)")}>
              <span style={st("font:500 12px 'DM Mono';color:#FF5C7A;flex:none;width:16px")}>03</span>
              <div><div style={st("font:700 12.5px 'Manrope'")}>Blow the bank, run's over</div><div style={st("font:400 11.5px/1.5 'Manrope';color:#9AA6BD;margin-top:2px")}>Drop below $1,000 and the day ends early. Size the wager to the read, not the ego.</div></div>
            </div>
            <div style={st("display:flex;gap:13px;align-items:flex-start;padding:13px 15px;border-radius:16px;background:rgba(182,162,255,.07);border:1px solid rgba(182,162,255,.18)")}>
              <span style={st("font:500 12px 'DM Mono';color:#B6A2FF;flex:none;width:16px")}>04</span>
              <div><div style={st("font:700 12.5px 'Manrope'")}>The clock calls for you</div><div style={st("font:400 11.5px/1.5 'Manrope';color:#9AA6BD;margin-top:2px")}>30s on Rookie, 10s on Desk. Let it hit zero and the round auto-skips. Change it in Setup.</div></div>
            </div>
            <div style={st("display:flex;gap:13px;align-items:flex-start;padding:13px 15px;border-radius:16px;background:rgba(53,227,155,.06);border:1px solid rgba(53,227,155,.18)")}>
              <span style={st("font:500 12px 'DM Mono';color:#35E39B;flex:none;width:16px")}>05</span>
              <div><div style={st("font:700 12.5px 'Manrope'")}>Real tape, masked</div><div style={st("font:400 11.5px/1.5 'Manrope';color:#9AA6BD;margin-top:2px")}>Every chart is real historical price action. Sector, size and instrument show up front — the name only lands after your call.</div></div>
            </div>
          </div>

          <div style={st("margin-top:auto;padding-top:20px")}>
            <button className="press" onClick={v.onPlay} style={st("width:100%;border:0;cursor:pointer;padding:17px;border-radius:19px;font:700 15px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 16px 36px -14px rgba(138,156,255,.8)")}>Got it — let's read</button>
          </div>
        </div>
      )}

      {v.isReady && (
        <div data-screen-label="02 Daily" className="fu" style={st("flex:1;display:flex;flex-direction:column;padding:58px 20px 12px;overflow-y:auto")}>
          <div style={st("display:flex;align-items:flex-end;justify-content:space-between")}>
            <div>
              <div style={st("font:800 10.5px 'Manrope';letter-spacing:.28em;color:#B6A2FF")}>TODAY'S LADDER</div>
              <div style={st("font:800 27px/1.05 'Outfit';letter-spacing:-.03em;margin-top:5px")}>Daily 10</div>
            </div>
            <div style={st("display:flex;align-items:center;gap:6px;padding:7px 11px;border-radius:99px;background:rgba(253,186,77,.12);border:1px solid rgba(253,186,77,.34)")}>
              <span style={st("font-size:12px")}>🔥</span>
              <span style={st("font:500 13px 'DM Mono';font-weight:700;color:#FDBA4D")}>{v.streakDays}</span>
              <span style={st("font:700 9.5px 'Manrope';letter-spacing:.12em;color:#FDBA4D")}>DAY</span>
            </div>
          </div>

          <div style={st("margin-top:18px;border-radius:20px;padding:16px;background:linear-gradient(150deg,rgba(255,255,255,.05),rgba(255,255,255,0) 40%),#111622;border:1px solid rgba(221,231,255,.09)")}>
            <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin-bottom:12px")}>
              <span style={st("font:800 9.5px 'Manrope';letter-spacing:.24em;color:#66728A")}>STREAK</span>
              <span style={st("font:400 10.5px 'Manrope';color:#9AA6BD")}>Longest 14</span>
            </div>
            <div style={st("display:flex;gap:4px")}>
              {v.streakCells.map((d, _i) => (
                <div style={st(`flex:1;height:30px;border-radius:7px;background:${d.bg};border:1px solid ${d.bd};display:flex;align-items:center;justify-content:center;font:500 8px 'DM Mono';color:${d.fg}`)}>{d.label}</div>
              ))}
            </div>
            <div style={st("display:flex;align-items:center;gap:9px;margin-top:13px;padding-top:13px;border-top:1px solid rgba(221,231,255,.07)")}>
              <span style={st("width:26px;height:26px;flex:none;border-radius:8px;background:rgba(138,156,255,.14);border:1px solid rgba(138,156,255,.3);display:flex;align-items:center;justify-content:center;font-size:12px")}>❄</span>
              <div style={st("flex:1;min-width:0")}>
                <div style={st("font:700 11.5px 'Manrope'")}>{v.freezes} freeze token</div>
                <div style={st("font:400 10.5px 'Manrope';color:#9AA6BD")}>Covers one missed day. Earn one back every 7-day streak.</div>
              </div>
            </div>
          </div>

          <div style={st("margin-top:12px;border-radius:20px;padding:16px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
            <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px")}>
              <span style={st("font:800 9.5px 'Manrope';letter-spacing:.24em;color:#66728A")}>RISK FLOOR PER ROUND</span>
              <span style={st("font:500 10px 'DM Mono';color:#B6A2FF")}>5% → 25%</span>
            </div>
            <div style={st("display:flex;align-items:flex-end;gap:5px;height:54px")}>
              {v.rungPreview.map((r, _i) => (
                <div style={st("flex:1;display:flex;flex-direction:column;align-items:center;gap:5px")}>
                  <div style={st(`width:100%;height:${r.h};border-radius:4px;background:${r.bg};transform-origin:bottom;animation:rise .5s cubic-bezier(.22,1,.36,1) both;animation-delay:${r.delay}`)}></div>
                  <span style={st("font:500 7.5px 'DM Mono';color:#4E586D")}>{r.n}</span>
                </div>
              ))}
            </div>
            <p style={st("font:400 11.5px/1.5 'Manrope';color:#9AA6BD;margin:13px 0 0;text-wrap:pretty")}>Late rounds force bigger dollar commitments. Build the bank early — you'll need the cushion.</p>
          </div>

          <div style={st("display:flex;gap:10px;margin-top:12px")}>
            <div style={st("flex:1;border-radius:18px;padding:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 9px 'Manrope';letter-spacing:.2em;color:#66728A")}>OPENING BANK</div>
              <div style={st("font:700 21px 'DM Mono';letter-spacing:-.03em;margin-top:4px")}>{v.bankStartLabel}</div>
            </div>
            <div style={st("flex:1;border-radius:18px;padding:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 9px 'Manrope';letter-spacing:.2em;color:#66728A")}>YOUR RATING</div>
              <div style={st("font:700 21px 'DM Mono';letter-spacing:-.03em;margin-top:4px;color:#8A9CFF")}>1,680</div>
            </div>
          </div>

            <div style={st("margin-top:auto;padding-top:16px")}>
            <div style={st("display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:10px")}>
              <span style={st("width:5px;height:5px;border-radius:99px;background:#B6A2FF;display:block")}></span>
              <span style={st("font:500 9.5px 'DM Mono';letter-spacing:.06em;color:#8892A6")}>{v.cfgSummary}</span>
            </div>
            {v.lotsLine ? <div style={st("font:500 11px 'Manrope';color:#9AA6BD;text-align:center;margin-bottom:10px")}>{v.lotsLine}</div> : null}
            <button className="press" disabled={v.startDisabled} onClick={v.onStart} style={st(`width:100%;border:0;cursor:${v.startDisabled ? 'default' : 'pointer'};padding:17px;border-radius:19px;font:700 15px 'Outfit';color:#080A0F;background:${v.startDisabled ? '#2A3348' : 'linear-gradient(140deg,#A9B6FF,#8A9CFF)'};box-shadow:${v.startDisabled ? 'none' : '0 16px 36px -14px rgba(138,156,255,.8)'};opacity:${v.startDisabled ? '.7' : '1'}`)}>{v.startLabel}</button>
          </div>
        </div>
      )}

      {v.isRun && (
        <div data-screen-label="03 Round" onPointerDown={v.onDown} onPointerMove={v.onMove} onPointerUp={v.onUp} onPointerCancel={v.onUp} style={st(`position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;cursor:${v.stageCursor}`)}>

          <svg viewBox="0 0 390 844" width="100%" height="100%" preserveAspectRatio="none" style={st("position:absolute;inset:0;display:block")}>
            <defs>
              <linearGradient id="csVeil" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#070910" stop-opacity="0.25" />
                <stop offset="0.16" stop-color="#0B0E18" stop-opacity="0.92" />
                <stop offset="1" stop-color="#070910" stop-opacity="0.99" />
              </linearGradient>
              <pattern id="csHatch" width="7" height="7" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(182,162,255,.12)" strokeWidth="1.4" />
              </pattern>
            </defs>

            {v.grid.map((g, _i) => (
              <line x1="6" x2="346" y1={g.y} y2={g.y} stroke="rgba(255,255,255,.04)" strokeWidth="1" />
            ))}
            {v.momRefs.map((r, _i) => (
              <line x1="6" x2="346" y1={r.y} y2={r.y} stroke="rgba(138,156,255,.22)" strokeWidth="1" strokeDasharray="2,3" />
            ))}

            <g transform={`translate(${v.scrollX},0)`} style={st(`transition:${v.scrollTrans}`)}>
              {v.showBoll && (
                <g>
                  <path d={v.bollFill} fill="rgba(138,156,255,.05)" />
                  <path d={v.bollUp} fill="none" stroke="rgba(138,156,255,.34)" strokeWidth="1.1" strokeDasharray="3,3" />
                  <path d={v.bollLo} fill="none" stroke="rgba(138,156,255,.34)" strokeWidth="1.1" strokeDasharray="3,3" />
                </g>
              )}
              {v.showTint && (
                <rect x={v.tintX} y={v.tintY} width={v.tintW} height={v.tintH} fill={v.tintFill} />
              )}
              {v.showEma && (
                <g>
                  <path d={v.ema50} fill="none" stroke="#8A9CFF" strokeWidth="2" strokeLinecap="round" />
                  <path d={v.ema20} fill="none" stroke="#FDBA4D" strokeWidth="2" strokeLinecap="round" />
                </g>
              )}

              {v.candles.map((c, _i) => (
                <g className={c.cls} opacity={c.op}>
                  <line x1={c.x} x2={c.x} y1={c.wy1} y2={c.wy2} stroke={c.fill} strokeWidth="1.3" opacity="0.6" />
                  <rect x={c.bx} y={c.by} width={c.w} height={c.bh} rx="1.2" fill={c.fill} />
                  <rect x={c.bx} y={c.vy} width={c.w} height={c.vh} rx="1" fill={c.fill} opacity="0.42" />
                </g>
              ))}

              {v.isMacd && (
                <g>
                  {v.momBars.map((b, _i) => (
                    <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="1" fill={b.fill} opacity="0.85" />
                  ))}
                  <path d={v.momSignal} fill="none" stroke="#B6A2FF" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" />
                </g>
              )}
              {v.isRsi && (
                <path d={v.momPath} fill="none" stroke="#B6A2FF" strokeWidth="1.8" strokeLinecap="round" />
              )}

              <line x1={v.anchorX1} x2={v.anchorX2} y1={v.anchorY} y2={v.anchorY} stroke="rgba(240,244,255,.26)" strokeWidth="1" strokeDasharray="2,4" />
              <line x1={v.cutX} x2={v.cutX} y1={v.cutY1} y2={v.cutY2} stroke="#8A9CFF" strokeWidth="1.2" strokeDasharray="3,4" opacity="0.7" />
            </g>

            {v.showVeil && (
              <g>
                <rect x={v.veilX} y={v.veilY} width={v.veilW} height={v.veilH} fill="url(#csVeil)" />
                <rect x={v.veilX} y={v.veilY} width={v.veilW} height={v.veilH} fill="url(#csHatch)" opacity={v.veilHatch} />
                <line x1={v.veilX} x2={v.veilX} y1={v.veilY} y2={v.veilBotY} stroke="rgba(182,162,255,.5)" strokeWidth="1" />
              </g>
            )}

            <g transform={`translate(${v.scrollX},0)`} style={st(`transition:${v.scrollTrans}`)}>
              <rect x={v.cutChipX} y={v.cutChipY} width="40" height="15" rx="7.5" fill="#8A9CFF" />
              <text x={v.cutX} y={v.cutTextY} textAnchor="middle" fontFamily="DM Mono" fontSize="7.8" fontWeight="700" fill="#070910">CUT</text>
              {v.showResolve && (
                <g className="pi">
                  <rect x={v.resRingX} y={v.resRingY} width={v.resRingW} height={v.resRingH} rx="4" fill="none" stroke="#FDBA4D" strokeWidth="1.4" />
                  <line x1={v.resX} x2={v.resX} y1={v.resLineY} y2={v.resLineBot} stroke="#FDBA4D" strokeWidth="1" strokeDasharray="2,3" opacity="0.55" />
                  <circle cx={v.sealCX} cy={v.sealCY} r="22.5" fill="none" stroke={v.sealStroke} strokeWidth="1" opacity="0.35" />
                  <text x={v.sealCX} y={v.sealTY} textAnchor="middle" fontFamily="Manrope" fontSize="7" fontWeight="800" letter-spacing="1.4" fill={v.sealStroke}>SETTLED</text>
                </g>
              )}
            </g>

            <text x={v.veilTextX} y={v.veilTextY} transform={v.veilTextRot} textAnchor="middle" fontFamily="DM Mono" fontSize="8.6" letter-spacing="2.6" fill="#5A6478" opacity={v.veilTextOp}>NEXT MOVE?</text>
          </svg>

          <div style={st("position:absolute;inset:0;z-index:12;pointer-events:none")}>
            <span style={st(`position:absolute;left:90%;top:${v.axisHintTop};font:800 7px 'Manrope';letter-spacing:.16em;color:#5A6478;white-space:nowrap`)}>VS CUT</span>
            {v.axis.map((a, _i) => (
              <span style={st(`position:absolute;left:90%;top:${a.top};transform:translateY(-50%);font:400 8.6px 'DM Mono';color:#5A6478;white-space:nowrap`)}>{a.label}</span>
            ))}
            {v.momRefs.map((r, _i) => (
              <span style={st(`position:absolute;left:90%;top:${r.top};transform:translateY(-50%);font:400 7.6px 'DM Mono';color:#5A6478`)}>{r.label}</span>
            ))}
            <div style={st(`position:absolute;left:2%;right:11.3%;top:${v.volRowTop};transform:translateY(-100%);display:flex;align-items:baseline;justify-content:space-between;gap:8px`)}>
              <span style={st("font:800 8.4px 'Manrope';letter-spacing:.18em;color:#7C879C")}>VOLUME</span>
              <span style={st(`font:700 9px 'DM Mono';color:${v.volColor}`)}>{v.volReadout}</span>
            </div>
            <div style={st(`position:absolute;left:2%;right:11.3%;top:${v.momRowTop};transform:translateY(-100%);display:flex;align-items:baseline;justify-content:space-between;gap:8px`)}>
              <span style={st("font:800 8.4px 'Manrope';letter-spacing:.18em;color:#7C879C")}>{v.momLabel}</span>
              <span style={st(`font:700 9px 'DM Mono';color:${v.momColor}`)}>{v.momReadout}</span>
            </div>
          </div>

          <div style={st(`position:absolute;inset:0;pointer-events:none;background:${v.edgeGlow};opacity:${v.edgeOpacity};transition:${v.glowTrans}`)}></div>
          <div style={st(`position:absolute;inset:0;pointer-events:none;box-shadow:${v.armRing};transition:box-shadow .12s linear`)}></div>

          <div style={st("position:absolute;top:0;left:0;right:0;z-index:30;padding:46px 16px 12px;background:linear-gradient(180deg,rgba(7,9,16,.93) 52%,rgba(7,9,16,.6) 80%,rgba(7,9,16,0));pointer-events:none")}>
            <div style={st("display:flex;align-items:center;gap:12px")}>
              <button className="press" onClick={v.onExit} style={st("width:28px;height:28px;flex:none;border-radius:9px;border:1px solid rgba(221,231,255,.12);background:rgba(13,17,25,.8);color:#8892A6;cursor:pointer;font:400 15px 'Manrope';line-height:1;pointer-events:auto")}>×</button>
              <div style={st("flex:1;min-width:0")}>
                <div style={st("font:800 9px 'Manrope';letter-spacing:.22em;color:#66728A")}>ROUND</div>
                <div style={st("font:700 14px 'DM Mono';letter-spacing:-.02em;margin-top:1px")}>{v.roundLabel}<span style={st("color:#4E586D")}> / 10</span></div>
              </div>
              {v.clockOn && (
                <div style={st(`display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:99px;background:${v.clockBg};border:1px solid ${v.clockBd}`)}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={v.clockColor} strokeWidth="2.4"><circle cx="12" cy="12" r="9" /><path d="M12 7v5.2l3.2 2" strokeLinecap="round" /></svg>
                  <span style={st(`font:700 11px 'DM Mono';color:${v.clockColor}`)}>{v.clockLabel}</span>
                </div>
              )}
              {v.streakOn && (
                <div className="pi" style={st("display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:99px;background:rgba(253,186,77,.14);border:1px solid rgba(253,186,77,.36)")}>
                  <span style={st("font-size:10px")}>🔥</span><span style={st("font:700 11px 'DM Mono';color:#FDBA4D")}>{v.runStreak}</span>
                </div>
              )}
              <div style={st("text-align:right")}>
                <div style={st("font:800 9px 'Manrope';letter-spacing:.22em;color:#66728A")}>BANK</div>
                <div style={st(`font:700 19px 'DM Mono';letter-spacing:-.035em;margin-top:1px;color:${v.bankColor};text-shadow:0 0 22px ${v.bankGlow}`)}>{v.bankLabel}</div>
              </div>
            </div>

            <div style={st("display:flex;gap:3px;margin-top:8px")}>
              {v.rungs.map((r, _i) => (
                <div style={st(`flex:1;height:3px;border-radius:2px;background:${r.bg};box-shadow:${r.shadow}`)}></div>
              ))}
            </div>
            {v.clockOn && (
              <div style={st("height:2px;border-radius:2px;margin-top:5px;background:rgba(26,33,48,.9);overflow:hidden")}>
                <div style={st(`height:100%;border-radius:2px;width:${v.clockW};background:${v.clockColor};transition:width .95s linear`)}></div>
              </div>
            )}

            {v.showRail && (
              <div style={st("margin-top:9px;border-radius:14px;padding:8px 11px;display:flex;align-items:center;gap:9px;background:linear-gradient(90deg,rgba(138,156,255,.13),rgba(13,17,25,.72) 46%,rgba(53,227,155,.06));border:1px solid rgba(221,231,255,.09)")}>
                <span className="gl" style={st("width:6px;height:6px;flex:none;border-radius:99px;background:#8A9CFF;box-shadow:0 0 0 3px rgba(138,156,255,.14),0 0 11px #8A9CFF")}></span>
                <div style={st("flex:1;min-width:0")}>
                  <div style={st("font:800 8px 'Manrope';letter-spacing:.2em;color:#66728A")}>AUTO-ASSIGNED SIGNALS</div>
                  <div style={st("font:700 11px 'Manrope';color:#C6CFE0;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>{v.sigLine}</div>
                </div>
                <span style={st("font:500 8.5px 'DM Mono';padding:3px 6px;border-radius:6px;color:#B6A2FF;background:rgba(138,156,255,.14);flex:none")}>{v.difficultyLabel}</span>
              </div>
            )}

            <div style={st("display:flex;align-items:center;gap:6px;margin-top:7px;padding-right:34px")}>
              {v.ctxChips.map((c, _i) => (
                <span style={st(`font:700 8px 'Manrope';letter-spacing:.13em;padding:3.5px 7px;border-radius:6px;background:${c.bg};border:1px solid ${c.bd};color:${c.fg};white-space:nowrap`)}>{c.l}</span>
              ))}
              <span style={st("margin-left:auto;font:500 8.5px 'DM Mono';color:#4E586D;white-space:nowrap")}>{v.tfLabel}</span>
            </div>
            <div style={st("display:flex;align-items:center;gap:10px;margin-top:7px;padding-right:34px")}>
              <span style={st("font:500 10px 'DM Mono';color:#8892A6")}>{v.synthId}</span>
              <div style={st("display:flex;align-items:center;gap:9px;margin-left:auto")}>
                {v.legend.map((l, _i) => (
                  <span style={st("display:flex;align-items:center;gap:4px")}><span style={st(`width:12px;border-top:2px ${l.dash} ${l.color};display:inline-block`)}></span><span style={st("font:700 8.5px 'Manrope';letter-spacing:.04em;color:#8892A6")}>{l.label}</span></span>
                ))}
              </div>
            </div>
          </div>

          {v.stampOn && (
            <div style={st("position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;pointer-events:none")}>
              <div className={v.stampCls} style={st(`transform:rotate(-8deg);border-radius:18px;padding:11px 26px;background:rgba(7,9,16,.86);border:3px solid ${v.stampColor};color:${v.stampColor};opacity:${v.stampOpacity};box-shadow:${v.stampShadow}`)}>
                <div style={st("font:800 36px/1 'Outfit';letter-spacing:.1em")}>{v.stampLabel}</div>
                {v.armed && (
                  <div style={st("font:700 12px 'DM Mono';text-align:center;margin-top:5px")}>{v.stampWager}</div>
                )}
              </div>
            </div>
          )}

          {v.isObserve && (
            <div style={st("position:absolute;bottom:0;left:0;right:0;z-index:34;padding:26px 16px 20px;background:linear-gradient(0deg,rgba(7,9,16,.97) 46%,rgba(7,9,16,.78) 74%,rgba(7,9,16,0))")}>
              <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin-bottom:6px")}>
                <span style={st("font:800 9px 'Manrope';letter-spacing:.22em;color:#66728A")}>AT RISK</span>
                <span style={st(`font:700 12px 'DM Mono';color:${v.wagerColor}`)}>{v.wagerLabel}</span>
              </div>
              <div style={st("position:relative;height:8px;border-radius:99px;background:rgba(26,33,48,.9);overflow:hidden")}>
                <div style={st(`position:absolute;left:0;top:0;bottom:0;width:${v.floorW};background:rgba(138,156,255,.22)`)}></div>
                <div style={st(`position:absolute;left:0;top:0;bottom:0;width:${v.wagerW};border-radius:99px;background:${v.wagerFill};box-shadow:${v.wagerShadow};transition:${v.wagerTrans}`)}></div>
              </div>
              <div style={st("display:flex;justify-content:space-between;margin-top:5px")}>
                <span style={st("font:400 9px 'DM Mono';color:#4E586D")}>floor {v.floorLabel}</span>
                <span style={st("font:400 9px 'DM Mono';color:#4E586D")}>max {v.maxLabel}</span>
              </div>

              <div style={st("display:flex;align-items:center;justify-content:center;gap:7px;margin-top:14px")}>
                <span style={st("display:flex;align-items:center;gap:5px;padding:7px 11px;border-radius:99px;background:rgba(53,227,155,.08);border:1px solid rgba(53,227,155,.28)")}>
                  <span style={st("font:700 11px 'DM Mono';color:#35E39B;line-height:1")}>↑</span>
                  <span style={st("font:700 10px 'Outfit';letter-spacing:.12em;color:#35E39B")}>LONG</span>
                </span>
                <span style={st("display:flex;align-items:center;gap:5px;padding:7px 11px;border-radius:99px;background:rgba(253,186,77,.08);border:1px solid rgba(253,186,77,.28)")}>
                  <span style={st("font:700 11px 'DM Mono';color:#FDBA4D;line-height:1")}>↔</span>
                  <span style={st("font:700 10px 'Outfit';letter-spacing:.12em;color:#FDBA4D")}>STAND ASIDE</span>
                </span>
                <span style={st("display:flex;align-items:center;gap:5px;padding:7px 11px;border-radius:99px;background:rgba(255,92,122,.08);border:1px solid rgba(255,92,122,.28)")}>
                  <span style={st("font:700 11px 'DM Mono';color:#FF5C7A;line-height:1")}>↓</span>
                  <span style={st("font:700 10px 'Outfit';letter-spacing:.12em;color:#FF5C7A")}>SHORT</span>
                </span>
              </div>
              <p style={st("font:400 10px 'Manrope';color:#4E586D;text-align:center;margin:9px 0 0")}><span className="bob" style={st("color:#8A9CFF")}>Drag the chart</span> — how far you pull sets the wager</p>
            </div>
          )}

          {v.isReveal && (
            <div style={st("position:absolute;bottom:0;left:0;right:0;z-index:34;padding:26px 16px 22px;background:linear-gradient(0deg,rgba(7,9,16,.96) 46%,rgba(7,9,16,0))")}>
              <div style={st("padding:12px 14px 13px;border-radius:16px;background:rgba(13,17,25,.94);border:1px solid rgba(221,231,255,.1)")}>
                <div style={st("display:flex;align-items:center;justify-content:space-between")}>
                  <div style={st("display:flex;align-items:center;gap:9px")}>
                    <span style={st("font:800 9px 'Manrope';letter-spacing:.2em;color:#66728A")}>YOUR CALL</span>
                    <span style={st(`font:700 11px 'Outfit';letter-spacing:.1em;padding:4px 10px;border-radius:99px;color:${v.callColor};border:1px solid ${v.callColor}`)}>{v.callLabel}</span>
                  </div>
                  <span style={st("font:700 11px 'DM Mono';color:#9AA6BD")}>{v.wagerLabel}</span>
                </div>
                <div style={st("display:flex;align-items:flex-end;justify-content:space-between;margin-top:9px")}>
                  <div>
                    <div style={st("font:800 8.5px 'Manrope';letter-spacing:.26em;color:#66728A")}>RUNNING</div>
                    <div style={st(`font:700 36px 'DM Mono';letter-spacing:-.05em;line-height:1.05;color:${v.revealColor};text-shadow:0 0 28px ${v.revealGlow}`)}>{v.revealPct}</div>
                  </div>
                  <span style={st(`font:700 12px 'DM Mono';color:${v.revealColor};padding-bottom:3px`)}>{v.revealBank}</span>
                </div>
              </div>
              <div style={st("display:flex;gap:2px;margin-top:11px")}>
                {v.tapeCells.map((t, _i) => (
                  <div style={st(`flex:1;height:4px;border-radius:2px;background:${t.bg}`)}></div>
                ))}
              </div>
              <p style={st("font:400 10.5px 'Manrope';letter-spacing:.16em;color:#4E586D;text-align:center;margin:11px 0 0")}>TAPE ROLLING…</p>
            </div>
          )}

          {v.tapeWait && (
            <div style={st("position:absolute;inset:0;z-index:45;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;background:rgba(7,9,16,.78);pointer-events:none")}>
              <p style={st("font:800 9px 'Manrope';letter-spacing:.22em;color:#66728A;margin:0")}>{v.tapeWaitKicker}</p>
              <p style={st("font:600 15px/1.35 'Outfit';color:#C6CFE0;margin:10px 0 0;text-align:center;text-wrap:pretty")}>{v.tapeWaitLine}</p>
              {v.tapeWaitBy ? (
                <p style={st("font:500 11px 'Manrope';color:#8892A6;margin:10px 0 0")}>— {v.tapeWaitBy}</p>
              ) : null}
            </div>
          )}

          {v.coachOn && (
            <div onClick={v.endCoach} style={st("position:absolute;inset:0;z-index:46;cursor:pointer;background:radial-gradient(72% 40% at 50% 52%,rgba(4,6,11,.42),rgba(4,6,11,.86))")}>
              <div style={st("position:absolute;left:0;right:0;top:214px;height:300px;display:flex;align-items:center;justify-content:center")}>
                <span className="gpullU" style={st("position:absolute;left:50%;bottom:50%;width:2.5px;margin-left:-1.25px;border-radius:2px;background:linear-gradient(0deg,rgba(53,227,155,0),rgba(53,227,155,.8));display:block")}></span>
                <span className="gpullD" style={st("position:absolute;left:50%;top:50%;width:2.5px;margin-left:-1.25px;border-radius:2px;background:linear-gradient(180deg,rgba(255,92,122,0),rgba(255,92,122,.8));display:block")}></span>
                <div className="gcard" style={st("position:relative")}>
                  <div className="gfx" style={st("width:58px;height:58px;border-radius:50%;background:rgba(26,33,48,.86);border:2px solid rgba(221,231,255,.2);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center")}>
                    <span style={st("width:16px;height:16px;border-radius:50%;background:rgba(240,244,255,.82);display:block")}></span>
                  </div>
                </div>
              </div>

              <div style={st("position:absolute;left:0;right:0;top:150px;display:flex;flex-direction:column;align-items:center;gap:4px")}>
                <span className="gtL" style={st("position:absolute;font:800 17px 'Outfit';letter-spacing:-.01em;color:#35E39B;white-space:nowrap")}>Drag up for the bulls</span>
                <span className="gtS" style={st("position:absolute;font:800 17px 'Outfit';letter-spacing:-.01em;color:#FF5C7A;white-space:nowrap")}>Drag down for the bears</span>
                <span className="gtK" style={st("position:absolute;font:800 17px 'Outfit';letter-spacing:-.01em;color:#FDBA4D;white-space:nowrap")}>Sideways to stand aside</span>
              </div>

              <div style={st("position:absolute;left:0;right:0;bottom:0;padding:22px 20px 26px;background:linear-gradient(0deg,#070910 62%,rgba(7,9,16,.97) 82%,rgba(7,9,16,0))")}>
                <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin-bottom:6px")}>
                  <span style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#8892A6")}>HOW FAR YOU PULL</span>
                  <span style={st("position:relative;display:block;height:14px;flex:1;min-width:0")}>
                    <span className="gtL" style={st("position:absolute;right:0;top:0;font:500 12px 'DM Mono';color:#35E39B;white-space:nowrap")}>$1,240 · 12%</span>
                    <span className="gtS" style={st("position:absolute;right:0;top:0;font:500 12px 'DM Mono';color:#FF5C7A;white-space:nowrap")}>$2,480 · 25%</span>
                    <span className="gtK" style={st("position:absolute;right:0;top:0;font:500 12px 'DM Mono';color:#FDBA4D;white-space:nowrap")}>nothing at risk</span>
                  </span>
                </div>
                <div style={st("position:relative;height:8px;border-radius:99px;background:rgba(26,33,48,.9);overflow:hidden")}>
                  <span className="gmL" style={st("position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,rgba(53,227,155,.5),#35E39B);display:block")}></span>
                  <span className="gmS" style={st("position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,rgba(255,92,122,.5),#FF5C7A);display:block")}></span>
                </div>
                <div style={st("display:flex;flex-direction:column;align-items:center;gap:3px;margin-top:18px")}>
                  <span style={st("font:700 12.5px 'Manrope';color:#C6CFE0")}>Tap anywhere to start</span>
                  <span style={st("font:400 9.5px 'Manrope';color:#4E586D")}>{v.coachLabel}</span>
                </div>
              </div>
            </div>
          )}

          {v.showResolve && (
            <div className="pi" style={st(`position:absolute;left:${v.sealL};top:${v.sealT};width:40px;height:40px;margin:-20px 0 0 -20px;z-index:24;pointer-events:none;border-radius:50%;overflow:hidden;border:1.6px solid ${v.sealStroke};background:${v.sealBg};box-shadow:0 6px 18px rgba(0,0,0,.65)`)}>
              {v.sealBull && (
                <img src={art("b29014f9-c474-4393-8d1d-b4907c219cd7")} width="40" height="40" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:52% 42%")} alt="" />
              )}
              {v.sealBear && (
                <img src={art("22442aad-225b-405c-ad9d-4606b0921b91")} width="40" height="40" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:48% 40%")} alt="" />
              )}
            </div>
          )}

          {v.bigWin && (
            <div style={st("position:absolute;left:0;right:0;top:150px;height:250px;z-index:33;display:flex;align-items:center;justify-content:center;pointer-events:none")}>
              <span className="shock" style={st("position:absolute;width:210px;height:210px;border-radius:50%;border:2px solid rgba(53,227,155,.7);box-shadow:0 0 60px rgba(53,227,155,.5),inset 0 0 40px rgba(53,227,155,.35);display:block")}></span>
              <span className="charge" style={st("position:relative;display:block;width:186px;height:186px;border-radius:50%;overflow:hidden;border:2.5px solid rgba(53,227,155,.75);box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 46px rgba(53,227,155,.55),inset 0 0 30px rgba(0,0,0,.5)")}>
                {v.wentLong && (
                  <img src={art("b29014f9-c474-4393-8d1d-b4907c219cd7")} width="186" height="186" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:52% 42%")} alt="" />
                )}
                {v.wentShort && (
                  <img src={art("22442aad-225b-405c-ad9d-4606b0921b91")} width="186" height="186" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:48% 40%")} alt="" />
                )}
              </span>
            </div>
          )}

          {v.bigLoss && (
            <div style={st("position:absolute;left:0;right:0;top:150px;height:250px;z-index:33;display:flex;align-items:center;justify-content:center;pointer-events:none;overflow:hidden")}>
              <span className="sweep" style={st("position:absolute;display:block;width:216px;height:216px;border-radius:50%;overflow:hidden;filter:grayscale(.45);box-shadow:0 0 40px rgba(255,92,122,.45)")}>
                {v.wentLong && (
                  <img src={art("22442aad-225b-405c-ad9d-4606b0921b91")} width="216" height="216" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:48% 40%")} alt="" />
                )}
                {v.wentShort && (
                  <img src={art("b29014f9-c474-4393-8d1d-b4907c219cd7")} width="216" height="216" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:52% 42%")} alt="" />
                )}
              </span>
              <span className="frac" style={st("position:relative;display:block;width:172px;height:172px;border-radius:50%;overflow:hidden;border:2.5px solid rgba(255,92,122,.6);box-shadow:0 18px 36px rgba(0,0,0,.75),inset 0 0 30px rgba(0,0,0,.55)")}>
                {v.wentLong && (
                  <img src={art("b29014f9-c474-4393-8d1d-b4907c219cd7")} width="172" height="172" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:52% 42%")} alt="" />
                )}
                {v.wentShort && (
                  <img src={art("22442aad-225b-405c-ad9d-4606b0921b91")} width="172" height="172" style={st("display:block;width:100%;height:100%;object-fit:cover;object-position:48% 40%")} alt="" />
                )}
              </span>
            </div>
          )}

          {v.isResult && (
            <div className="sheet" style={st("position:absolute;bottom:0;left:0;right:0;z-index:36;display:flex;flex-direction:column;gap:8px;padding:16px 16px 20px;border-radius:26px 26px 0 0;background:linear-gradient(180deg,rgba(11,14,24,.97),#070910 30%);border-top:1px solid rgba(221,231,255,.1);box-shadow:0 -24px 60px -20px rgba(0,0,0,.95)")}>
              <div className="fu" style={st(`border-radius:20px;overflow:hidden;background:linear-gradient(158deg,#1B2338,#0C1017 62%);border:1px solid ${v.cardBd};box-shadow:${v.cardGlow}`)}>
                <div style={st("overflow:hidden")}>
                  <div style={st(`display:flex;width:200%;transform:${v.cardX};transition:transform .42s cubic-bezier(.4,0,.2,1)`)}>

                    <div style={st("width:50%;flex:none;display:flex;flex-direction:column;min-height:178px")}>
                      <div style={st(`display:flex;align-items:center;gap:8px;padding:7px 12px;background:${v.cardHdrBg};border-bottom:1px solid ${v.cardHdrBd}`)}>
                        <span style={st(`flex:none;white-space:nowrap;font:800 8px 'Manrope';letter-spacing:.2em;color:${v.cardAccent}`)}>{v.cardKicker}</span>
                        <span style={st("margin-left:auto;flex:none;white-space:nowrap;font:800 7.5px 'Manrope';letter-spacing:.14em;color:#8892A6")}>{v.diffChip}</span>
                        {v.rarityOn && (
                          <>
                          <span style={st(`flex:none;font:400 9px 'DM Mono';color:${v.cardAccent}`)}>{v.rarityFill}<span style={st("color:#4E586D")}>{v.rarityDim}</span></span>
                          <span style={st(`flex:none;white-space:nowrap;font:800 8px 'Manrope';letter-spacing:.14em;color:${v.cardAccent}`)}>{v.rarityLabel}</span>
                          </>
                        )}
                      </div>
                      <div style={st("display:flex;gap:12px;padding:14px 13px 0;flex:1")}>
                        {v.wasBull && (
                          <span style={st("width:56px;height:56px;flex:none;border-radius:15px;background:radial-gradient(80% 70% at 50% 22%,#16281F,#080D11);border:1.5px solid rgba(53,227,155,.55);display:flex;align-items:center;justify-content:center")}>
                            <img src={art("b29014f9-c474-4393-8d1d-b4907c219cd7")} alt="" width="48" height="48" style={st("display:block;border-radius:12px;object-fit:cover;object-position:52% 42%")} />
                          </span>
                        )}
                        {v.wasBear && (
                          <span style={st("width:56px;height:56px;flex:none;border-radius:15px;background:radial-gradient(80% 70% at 50% 22%,#2A1219,#0B0709);border:1.5px solid rgba(255,92,122,.55);display:flex;align-items:center;justify-content:center")}>
                            <img src={art("22442aad-225b-405c-ad9d-4606b0921b91")} alt="" width="48" height="48" style={st("display:block;border-radius:12px;object-fit:cover;object-position:48% 40%")} />
                          </span>
                        )}
                        <div style={st("flex:1;min-width:0")}>
                          <div style={st(`font:800 20px 'Outfit';letter-spacing:-.01em;color:${v.cardNameColor}`)}>{v.cardName}</div>
                          <div style={st("display:flex;align-items:baseline;gap:7px;margin-top:3px")}>
                            <span style={st("font:500 13px 'DM Mono';color:#C9BCFF")}>{v.revTicker}</span>
                            <span style={st("font:400 10px 'Manrope';color:#8892A6;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>{v.cardMeta}</span>
                          </div>
                          <div style={st("display:flex;align-items:center;gap:7px;margin-top:9px")}>
                            <span style={st(`flex:none;white-space:nowrap;font:700 21px 'DM Mono';letter-spacing:-.04em;color:${v.deltaColor}`)}>{v.deltaLabel}</span>
                            <span style={st("flex:none;white-space:nowrap;font:500 10px 'DM Mono';padding:3px 6px;border-radius:7px;background:rgba(182,162,255,.16);border:1px solid rgba(182,162,255,.4);color:#C9BCFF")}>{v.multLabel}</span>
                            <span style={st("margin-left:auto;flex:none;white-space:nowrap;font:500 10.5px 'DM Mono';color:#66728A")}>{v.bankLabel}</span>
                          </div>
                        </div>
                      </div>
                      <div style={st("display:flex;align-items:center;gap:9px;padding:12px 13px 13px")}>
                        <span style={st("flex:1;min-width:0;height:5px;border-radius:99px;background:#1A2130;overflow:hidden;display:block")}>
                          <span style={st(`display:block;height:100%;width:${v.cardsW};border-radius:99px;background:${v.cardAccent}`)}></span>
                        </span>
                        <span style={st("font:500 9.5px 'DM Mono';color:#9AA6BD;flex:none")}>{v.cardsLabel}</span>
                      </div>
                    </div>

                    <div style={st("width:50%;flex:none;display:flex;flex-direction:column;min-height:178px")}>
                      <div style={st(`display:flex;align-items:center;gap:8px;padding:7px 12px;background:${v.cardHdrBg};border-bottom:1px solid ${v.cardHdrBd}`)}>
                        <span style={st(`font:800 8px 'Manrope';letter-spacing:.2em;color:${v.cardAccent}`)}>WHAT THE TAPE WAS TELLING YOU</span>
                        <span style={st(`margin-left:auto;font:500 8.5px 'DM Mono';color:${v.cardAccent}`)}>{v.auditScore}</span>
                      </div>
                      <div style={st("padding:11px 13px 0;flex:1")}>
                        <p style={st("font:400 11.5px/1.5 'Manrope';color:#E4E9F5;margin:0;text-wrap:pretty")}>{v.insight}</p>
                        <div style={st("display:flex;flex-direction:column;gap:7px;margin-top:11px")}>
                          {v.auditRows.map((r, _i) => (
                            <div style={st("display:flex;align-items:center;gap:9px")}>
                              <span style={st(`width:16px;height:16px;flex:none;border-radius:5px;background:${r.bg};border:1px solid ${r.bd};color:${r.fg};font:700 9.5px 'Manrope';display:flex;align-items:center;justify-content:center`)}>{r.g}</span>
                              <span style={st("font:800 8.5px 'Manrope';letter-spacing:.14em;color:#9AA6BD;width:62px;flex:none")}>{r.l}</span>
                              <span style={st(`flex:1;min-width:0;font:400 10.5px 'Manrope';color:${r.tc}`)}>{r.t}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div style={st("display:flex;align-items:center;gap:8px;padding:11px 13px 13px")}>
                        <span style={st("font:800 8px 'Manrope';letter-spacing:.16em;color:#B6A2FF;flex:none")}>YOUR TELL</span>
                        <span style={st("font:400 10.5px 'Manrope';color:#9AA6BD;min-width:0")}>{v.tellLine}</span>
                      </div>
                    </div>

                  </div>
                </div>
                <div style={st("display:flex;align-items:center;gap:10px;padding:9px 13px;background:rgba(255,255,255,.03);border-top:1px solid rgba(221,231,255,.08)")}>
                  <button onClick={v.cardPg0} style={st("cursor:pointer;padding:6px;border:0;background:none;line-height:0")}>
                    <span style={st(`display:block;width:${v.dot0W};height:6px;border-radius:99px;background:${v.dot0Bg};transition:all .3s`)}></span>
                  </button>
                  <button onClick={v.cardPg1} style={st("cursor:pointer;padding:6px;border:0;background:none;line-height:0")}>
                    <span style={st(`display:block;width:${v.dot1W};height:6px;border-radius:99px;background:${v.dot1Bg};transition:all .3s`)}></span>
                  </button>
                  <button className="press" onClick={v.cardFlip} style={st(`margin-left:auto;cursor:pointer;padding:6px 12px;border-radius:99px;border:1px solid ${v.cardLine};background:${v.cardSoft};font:700 10px 'Manrope';letter-spacing:.06em;color:${v.cardAccent}`)}>{v.cardNav}</button>
                </div>
              </div>

              <div style={st("display:flex;align-items:center;gap:9px;padding:10px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
                <span style={st("width:20px;height:20px;flex:none;border-radius:50%;background:radial-gradient(80% 70% at 50% 22%,#2A1219,#0B0709);border:1px solid rgba(255,92,122,.45);display:flex;align-items:center;justify-content:center")}>
                  <img src={art("22442aad-225b-405c-ad9d-4606b0921b91")} width="17" height="17" style={st("display:block;border-radius:50%;object-fit:cover;object-position:48% 40%")} alt="" />
                </span>
                <span style={st("font:400 11px 'Manrope';color:#9AA6BD;flex:1;min-width:0")}>{v.roomLine} <span style={st("color:#C6CFE0")}>{v.roomTail}</span></span>
              </div>

              <button className="press" onClick={v.onNext} style={st("width:100%;border:0;cursor:pointer;padding:14px;border-radius:18px;font:700 14.5px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 12px 26px -14px rgba(138,156,255,.85);display:flex;align-items:center;justify-content:center;gap:8px")}>{v.nextLabel} <span className="bob">→</span></button>
            </div>
          )}
        </div>
      )}

      {v.isRecap && (
        <div data-screen-label="04 Recap" className="fu" style={st("flex:1;display:flex;flex-direction:column;padding:52px 18px 14px;overflow-y:auto;overflow-x:hidden")}>
          <div style={st("text-align:center;padding:4px 0 2px")}>
            <div style={st(`font:800 9.5px 'Manrope';letter-spacing:.32em;color:${v.recapAccent}`)}>{v.recapKicker}</div>
            <div style={st("font:700 42px 'DM Mono';letter-spacing:-.06em;margin-top:4px;color:#F0F4FF;text-shadow:0 0 44px rgba(138,156,255,.4)")}>{v.bankLabel}</div>
            <div style={st(`font:700 13px 'DM Mono';margin-top:1px;color:${v.pnlColor}`)}>{v.pnlLabel}</div>
          </div>

          <div style={st("margin-top:12px;border-radius:20px;padding:14px 15px 13px;background:linear-gradient(150deg,rgba(255,255,255,.05),rgba(255,255,255,0) 40%),#111622;border:1px solid rgba(221,231,255,.1)")}>
            <div style={st("display:flex;align-items:flex-end;justify-content:space-between")}>
              <div>
                <div style={st("font:800 8.5px 'Manrope';letter-spacing:.24em;color:#66728A")}>TRADER SKILL SCORE</div>
                <div style={st("display:flex;align-items:baseline;gap:6px;margin-top:2px")}>
                  <span style={st(`font:700 40px 'DM Mono';letter-spacing:-.06em;line-height:1;color:${v.tssColor}`)}>{v.tss}</span>
                  <span style={st("font:500 12px 'DM Mono';color:#4E586D")}>/ 100</span>
                </div>
              </div>
              <span style={st(`font:700 11px 'Outfit';letter-spacing:.05em;padding:6px 12px;border-radius:99px;color:${v.tssColor};border:1px solid ${v.tssColor};background:rgba(255,255,255,.03)`)}>{v.tier}</span>
            </div>
            <div style={st("display:flex;flex-direction:column;gap:9px;margin-top:13px")}>
              {v.meters.map((m, _i) => (
                <div>
                  <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin-bottom:4px")}>
                    <span style={st("font:800 8.5px 'Manrope';letter-spacing:.16em;color:#9AA6BD")}>{m.l}</span>
                    <span style={st("font:400 9.5px 'Manrope';color:#4E586D;margin-left:8px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>{m.s}</span>
                    <span style={st(`font:700 10px 'DM Mono';color:${m.c}`)}>{m.v}</span>
                  </div>
                  <div style={st("height:5px;border-radius:99px;background:#1A2130;overflow:hidden")}>
                    <div style={st(`height:100%;width:${m.w};border-radius:99px;background:${m.c}`)}></div>
                  </div>
                </div>
              ))}
            </div>
            <div style={st("display:flex;align-items:center;gap:7px;margin-top:12px;padding-top:11px;border-top:1px solid rgba(221,231,255,.07)")}>
              <span style={st("font-size:11px")}>🌍</span>
              <span style={st("font:400 11px 'Manrope';color:#9AA6BD")}>{v.pctileLabel}</span>
            </div>
          </div>

          <div style={st("display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px")}>
            <div style={st("padding:11px 10px;border-radius:16px;background:#0D1119;border:1px solid rgba(221,231,255,.08);text-align:center")}>
              <div style={st("font:800 8px 'Manrope';letter-spacing:.16em;color:#66728A")}>WIN RATE</div>
              <div style={st(`font:700 20px 'DM Mono';letter-spacing:-.03em;margin-top:4px;color:${v.accColor}`)}>{v.accLabel}</div>
              <div style={st("font:400 9px 'Manrope';color:#4E586D;margin-top:1px")}>{v.calledLabel} calls</div>
            </div>
            <div style={st("padding:11px 10px;border-radius:16px;background:#0D1119;border:1px solid rgba(221,231,255,.08);text-align:center")}>
              <div style={st("font:800 8px 'Manrope';letter-spacing:.16em;color:#66728A")}>BEST CALL</div>
              <div style={st("font:700 20px 'DM Mono';letter-spacing:-.04em;margin-top:4px;color:#35E39B;white-space:nowrap")}>{v.bestCall}</div>
              <div style={st("font:400 9px 'Manrope';color:#4E586D;margin-top:1px")}>{v.bestCallSub}</div>
            </div>
            <div style={st("padding:11px 10px;border-radius:16px;background:#0D1119;border:1px solid rgba(221,231,255,.08);text-align:center")}>
              <div style={st("font:800 8px 'Manrope';letter-spacing:.16em;color:#66728A")}>BEST RUN</div>
              <div style={st("font:700 20px 'DM Mono';letter-spacing:-.03em;margin-top:4px;color:#FDBA4D")}>{v.maxRunLabel}</div>
              <div style={st("font:400 9px 'Manrope';color:#4E586D;margin-top:1px")}>in a row</div>
            </div>
          </div>

          <div style={st("margin-top:10px;border-radius:20px;padding:12px 14px 6px;background:linear-gradient(150deg,rgba(255,255,255,.05),rgba(255,255,255,0) 40%),#111622;border:1px solid rgba(221,231,255,.09)")}>
            <div style={st("display:flex;align-items:baseline;justify-content:space-between;margin-bottom:6px")}>
              <span style={st("font:800 9px 'Manrope';letter-spacing:.22em;color:#66728A")}>BANK CURVE</span>
              <span style={st("font:400 9.5px 'DM Mono';color:#4E586D")}>peak {v.peakLabel}</span>
            </div>
            <svg viewBox="0 0 320 84" width="100%" style={st("display:block")}>
              <line x1="0" x2="320" y1={v.curveBaseY} y2={v.curveBaseY} stroke="rgba(240,244,255,.16)" strokeWidth="1" strokeDasharray="3,4" />
              <path d={v.curveArea} fill={v.curveFill} />
              <path d={v.curvePath} fill="none" stroke={v.curveStroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              {v.curveDots.map((d, _i) => (
                <circle cx={d.x} cy={d.y} r={d.r} fill={d.fill} stroke="#111622" strokeWidth="1.2" />
              ))}
            </svg>
          </div>

          <button className="press" onClick={v.toggleStats} style={st("width:100%;margin-top:10px;cursor:pointer;padding:11px;border-radius:14px;border:1px solid rgba(221,231,255,.1);background:#0D1119;color:#9AA6BD;font:700 11px 'Manrope';letter-spacing:.04em;display:flex;align-items:center;justify-content:center;gap:7px")}>{v.statsLabel} <span style={st("color:#66728A")}>{v.statsCaret}</span></button>

          {v.showStats && (
          <div className="fu">
          <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#66728A;margin:12px 0 6px")}>FULL BACKTEST</div>
          <div style={st("display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px")}>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>WIN RATE</div>
              <div style={st(`font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px;color:${v.accColor}`)}>{v.accLabel}</div>
            </div>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>PROFIT F.</div>
              <div style={st(`font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px;color:${v.pfColor}`)}>{v.pfLabel}</div>
            </div>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>AVG WIN</div>
              <div style={st("font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px;color:#35E39B")}>{v.avgWinLabel}</div>
            </div>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>AVG LOSS</div>
              <div style={st("font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px;color:#FF5C7A")}>{v.avgLossLabel}</div>
            </div>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>MAX DD</div>
              <div style={st(`font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px;color:${v.maxDDColor}`)}>{v.maxDDLabel}</div>
            </div>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>PER CALL</div>
              <div style={st(`font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px;color:${v.expColor}`)}>{v.expLabel}</div>
            </div>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>CALLS</div>
              <div style={st("font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px")}>{v.calledLabel}</div>
            </div>
            <div style={st("padding:9px 8px;border-radius:14px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
              <div style={st("font:800 7.5px 'Manrope';letter-spacing:.14em;color:#66728A")}>SKIPS</div>
              <div style={st("font:700 13px 'DM Mono';letter-spacing:-.03em;white-space:nowrap;margin-top:3px;color:#FDBA4D")}>{v.skipLabel}</div>
            </div>
          </div>

          <div style={st("margin-top:10px;padding:13px 15px 14px;border-radius:18px;background:rgba(138,156,255,.08);border:1px solid rgba(138,156,255,.26)")}>
            <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#B6A2FF")}>WINS BY CONVICTION</div>
            <div style={st("display:flex;flex-direction:column;gap:10px;margin-top:11px")}>
              {v.buckets.map((b, _i) => (
                <div style={st(`opacity:${b.op}`)}>
                  <div style={st("display:flex;align-items:baseline;gap:8px;margin-bottom:4px")}>
                    <span style={st("font:800 8.5px 'Manrope';letter-spacing:.14em;color:#C6CFE0;width:52px;flex:none")}>{b.l}</span>
                    <span style={st("font:400 9.5px 'Manrope';color:#66728A;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>{b.r} · {b.n}</span>
                    <span style={st(`font:700 10px 'DM Mono';color:${b.netColor};white-space:nowrap;flex:none`)}>{b.net}</span>
                    <span style={st("font:700 10px 'DM Mono';color:#9AA6BD;width:32px;text-align:right;flex:none")}>{b.wr}</span>
                  </div>
                  <div style={st("height:5px;border-radius:99px;background:rgba(26,33,48,.9);overflow:hidden")}>
                    <div style={st(`height:100%;width:${b.barW};border-radius:99px;background:${b.barBg}`)}></div>
                  </div>
                </div>
              ))}
            </div>
            <p style={st("font:400 10.5px/1.45 'Manrope';color:#9AA6BD;margin:11px 0 0;text-wrap:pretty")}>{v.calibVerdict} <span style={st("color:#4E586D")}>Right {v.calibRight} · wrong {v.calibWrong} of bank.</span></p>
          </div>
          </div>
          )}

          <div style={st("margin-top:8px")}>
            <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#66728A;margin-bottom:6px")}>ROUND BY ROUND</div>
            <div style={st("display:flex;gap:4px")}>
              {v.chips.map((c, _i) => (
                <div style={st(`flex:1;height:38px;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:${c.bg};border:1px solid ${c.bd};color:${c.fg}`)}>
                  <span style={st("font:700 11px 'Manrope';line-height:1")}>{c.sym}</span>
                  <span style={st("font:500 7px 'DM Mono';opacity:.8")}>{c.n}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={st("margin-top:8px;display:flex;align-items:center;justify-content:space-between;padding:11px 15px;border-radius:18px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
            <div>
              <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#66728A")}>SKILL RATING</div>
              <div style={st("display:flex;align-items:baseline;gap:7px;margin-top:3px")}>
                <span style={st("font:700 22px 'DM Mono';letter-spacing:-.03em")}>{v.newRating}</span>
                <span style={st(`font:700 12px 'DM Mono';color:${v.ratingColor}`)}>{v.ratingDelta}</span>
              </div>
            </div>
            <div style={st("text-align:right")}>
              <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#66728A")}>STREAK</div>
              <div style={st("font:700 15px 'DM Mono';margin-top:4px;color:#FDBA4D")}>🔥 {v.newStreak} days</div>
            </div>
          </div>

          <div style={st("margin-top:12px;display:flex;gap:9px")}>
            <button className="press" onClick={v.onReplay} style={st("flex:1;border:0;cursor:pointer;padding:16px;border-radius:18px;font:700 14.5px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 12px 26px -14px rgba(138,156,255,.85)")}>Run it again</button>
            <button className="press" onClick={v.goRanks} style={st("flex:none;border:1px solid rgba(221,231,255,.12);cursor:pointer;padding:16px 18px;border-radius:18px;font:700 14.5px 'Outfit';color:#C6CFE0;background:#0D1119")}>Ranks</button>
          </div>

          {v.saveOn && (
            <div style={st("position:absolute;inset:0;z-index:58;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(4,6,11,.8)")}>
              <div className="sheet" style={st("padding:20px 20px 26px;border-radius:28px 28px 0 0;background:linear-gradient(180deg,#131A2A,#0A0D16 42%);border-top:1px solid rgba(53,227,155,.28);box-shadow:0 -26px 60px -18px rgba(0,0,0,.95)")}>
                <div style={st("display:flex;align-items:center;gap:10px")}>
                  <span style={st("width:34px;height:34px;flex:none;border-radius:12px;background:rgba(53,227,155,.14);border:1px solid rgba(53,227,155,.4);display:flex;align-items:center;justify-content:center;font:700 15px 'DM Mono';color:#35E39B")}>☁</span>
                  <div style={st("min-width:0")}>
                    <div style={st("font:800 8.5px 'Manrope';letter-spacing:.24em;color:#35E39B")}>{v.streakDays}-DAY STREAK</div>
                    <div style={st("font:800 19px 'Outfit';letter-spacing:-.02em;margin-top:2px")}>Don't lose this</div>
                  </div>
                </div>
                <p style={st("font:400 11.5px/1.55 'Manrope';color:#9AA6BD;margin:11px 0 0;text-wrap:pretty")}>Your <span style={st("color:#C6CFE0")}>{v.cards} cards</span>, {v.streakDays}-day streak and skill rating live on this phone only. iCloud keeps them safe and puts them on your iPad too — no account, no email.</p>
                <button className="press" onClick={v.acceptSave} style={st("width:100%;margin-top:16px;border:0;cursor:pointer;padding:16px;border-radius:19px;font:700 15px 'Outfit';color:#04140C;background:linear-gradient(140deg,#5FF0B4,#35E39B);box-shadow:0 16px 36px -14px rgba(53,227,155,.75)")}>Back up to iCloud</button>
                <div style={st("display:flex;gap:9px;margin-top:9px")}>
                  <button className="press" onClick={v.laterSave} style={st("flex:1;border:1px solid rgba(221,231,255,.12);cursor:pointer;padding:13px;border-radius:17px;font:700 12.5px 'Manrope';color:#C6CFE0;background:rgba(13,17,25,.7)")}>Not now</button>
                  <button className="press" onClick={v.neverSave} style={st("flex:none;border:0;cursor:pointer;padding:13px 14px;border-radius:17px;font:500 11.5px 'Manrope';color:#66728A;background:none")}>Don't ask again</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {v.isRanks && (
        <div data-screen-label="05 Ranks" className="fu" style={st("flex:1;display:flex;flex-direction:column;padding:56px 16px 8px;overflow-y:auto;overflow-x:hidden")}>
          <div style={st("font:800 10px 'Manrope';letter-spacing:.28em;color:#B6A2FF")}>DAILY 10 · TODAY</div>
          <div style={st("font:800 27px 'Outfit';letter-spacing:-.03em;margin-top:5px")}>Global Ranks</div>
          <div style={st("display:flex;gap:6px;margin-top:14px;margin-bottom:12px")}>
            <span style={st("font:700 10px 'Manrope';letter-spacing:.06em;padding:7px 13px;border-radius:99px;background:rgba(138,156,255,.16);color:#A9B6FF;border:1px solid rgba(138,156,255,.3)")}>Today</span>
            <span style={st("font:700 10px 'Manrope';letter-spacing:.06em;padding:7px 13px;border-radius:99px;background:#0D1119;color:#66728A;border:1px solid rgba(221,231,255,.08)")}>All time</span>
            <span style={st("font:700 10px 'Manrope';letter-spacing:.06em;padding:7px 13px;border-radius:99px;background:#0D1119;color:#66728A;border:1px solid rgba(221,231,255,.08)")}>Friends</span>
          </div>
          <div style={st(`position:relative;max-height:${v.ranksCap};overflow:hidden`)}>
          <div style={st(`display:flex;flex-direction:column;gap:7px;filter:${v.ranksBlur};pointer-events:${v.ranksPE}`)}>
            {v.players.map((p, _i) => (
              <div style={st(`display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:16px;background:${p.bg};border:1px solid ${p.bd}`)}>
                <span style={st(`width:20px;text-align:center;font:700 12px 'DM Mono';color:${p.rankColor};flex:none`)}>{p.rank}</span>
                <span style={st(`width:30px;height:30px;flex:none;border-radius:10px;background:${p.avBg};display:flex;align-items:center;justify-content:center;font:800 12px 'Outfit';color:${p.avFg}`)}>{p.initial}</span>
                <div style={st("flex:1;min-width:0")}>
                  <div style={st(`font:700 12.5px 'Manrope';color:${p.nameColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis`)}>{p.name}</div>
                  <div style={st("font:400 10.5px 'Manrope';color:#66728A")}>{p.sub}</div>
                </div>
                <div style={st("text-align:right;flex:none")}>
                  <div style={st("font:700 12.5px 'DM Mono'")}>{p.rating}</div>
                  <div style={st(`font:400 9.5px 'DM Mono';color:${p.deltaColor}`)}>{p.delta}</div>
                </div>
              </div>
            ))}
          </div>
          {v.ranksLocked && (
            <div style={st("position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:12px;padding:64px 20px 20px;background:linear-gradient(180deg,rgba(7,9,16,.25) 8%,rgba(7,9,16,.88) 46%,#070910)")}>
              <div style={st("text-align:center")}>
                <div style={st("font:800 16px 'Outfit';letter-spacing:-.01em;color:#F0F4FF")}>18,402 players ranked today</div>
                <p style={st("font:400 11.5px/1.55 'Manrope';color:#9AA6BD;margin:5px 0 0;max-width:250px;text-wrap:pretty")}>Game Center puts your daily bank on the board. No sign-up, no email — it's the Apple ID you already use.</p>
              </div>
              <button className="press" onClick={v.showGC} style={st("border:0;cursor:pointer;padding:14px 22px;border-radius:18px;font:700 13.5px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 14px 30px -12px rgba(138,156,255,.85)")}>Turn on Game Center</button>
            </div>
          )}
          </div>

          {v.ranksLocked && (
            <div style={st("margin-top:12px;border-radius:20px;padding:14px 15px;background:linear-gradient(150deg,rgba(255,255,255,.05),rgba(255,255,255,0) 40%),#111622;border:1px solid rgba(221,231,255,.1)")}>
              <div style={st("font:800 8.5px 'Manrope';letter-spacing:.22em;color:#66728A")}>THE LADDER</div>
              <div style={st("display:flex;flex-direction:column;gap:6px;margin-top:11px")}>
                {v.tiers.map((t, _i) => (
                  <div style={st(`display:flex;align-items:center;gap:10px;padding:8px 11px;border-radius:13px;background:${t.bg};border:1px solid ${t.bd}`)}>
                    <span style={st(`width:22px;text-align:center;font:500 11px 'DM Mono';color:${t.fg};flex:none`)}>{t.i}</span>
                    <span style={st(`flex:1;min-width:0;font:700 12px 'Manrope';color:${t.fg}`)}>{t.l}</span>
                    <span style={st(`font:500 9.5px 'DM Mono';color:${t.sub};flex:none`)}>{t.r}</span>
                  </div>
                ))}
              </div>
              <p style={st("font:400 10.5px/1.5 'Manrope';color:#9AA6BD;margin:11px 0 0;text-wrap:pretty")}>You're a <span style={st("color:#C6CFE0")}>{v.myTier}</span> on local scores. Turn on Game Center to be ranked against everyone else.</p>
            </div>
          )}
        </div>
      )}

      {v.isYou && (
        <div data-screen-label="06 You" className="fu" style={st("flex:1;display:flex;flex-direction:column;padding:56px 16px 8px;overflow-y:auto;overflow-x:hidden")}>
          <div style={st("display:flex;align-items:center;gap:14px")}>
            <div style={st("width:60px;height:60px;flex:none;border-radius:19px;background:linear-gradient(140deg,#A9B6FF,#B6A2FF);display:flex;align-items:center;justify-content:center;font:800 25px 'Outfit';color:#080A0F;box-shadow:0 14px 30px -12px rgba(138,156,255,.7)")}>{v.handleInitial}</div>
            <div style={st("min-width:0")}>
              <div style={st("font:800 21px 'Outfit';letter-spacing:-.02em")}>{v.handle}</div>
              <div style={st("font:400 11.5px 'Manrope';color:#B6A2FF;margin-top:2px")}>{v.displayName}</div>
              <div style={st("font:400 10.5px 'Manrope';color:#66728A;margin-top:2px")}>{v.accountEmail}</div>
            </div>
          </div>

          <div style={st("margin-top:16px;border-radius:20px;padding:15px;background:linear-gradient(150deg,rgba(255,255,255,.05),rgba(255,255,255,0) 40%),#111622;border:1px solid rgba(221,231,255,.09)")}>
            <div style={st("display:flex;align-items:center;justify-content:space-between;margin-bottom:11px")}>
              <span style={st("font:800 9px 'Manrope';letter-spacing:.22em;color:#66728A")}>STREAK · 14 DAYS</span>
              <span style={st("display:flex;align-items:center;gap:5px;font:700 10px 'Manrope';color:#8A9CFF")}>❄ {v.freezes} freeze</span>
            </div>
            <div style={st("display:flex;gap:4px")}>
              {v.streakCells.map((d, _i) => (
                <div style={st(`flex:1;height:32px;border-radius:7px;background:${d.bg};border:1px solid ${d.bd};display:flex;align-items:center;justify-content:center;font:500 8px 'DM Mono';color:${d.fg}`)}>{d.label}</div>
              ))}
            </div>
          </div>

          <div style={st("display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:10px")}>
            {v.youStats.map((s, _i) => (
              <div style={st("padding:13px 14px;border-radius:17px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
                <div style={st("font:400 10.5px 'Manrope';color:#9AA6BD")}>{s.l}</div>
                <div style={st(`font:700 19px 'DM Mono';letter-spacing:-.03em;margin-top:3px;color:${s.c}`)}>{s.v}</div>
                <div style={st("font:400 9.5px 'Manrope';color:#4E586D;margin-top:2px")}>{s.s}</div>
              </div>
            ))}
          </div>

          <div style={st("margin-top:12px")}>
            <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#66728A;margin-bottom:8px")}>MILESTONES</div>
            <div style={st("display:flex;flex-direction:column;gap:7px")}>
              {v.milestones.map((m, _i) => (
                <div style={st(`display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:15px;background:${m.bg};border:1px solid ${m.bd}`)}>
                  <span style={st(`width:26px;height:26px;flex:none;border-radius:9px;background:${m.iconBg};display:flex;align-items:center;justify-content:center;font:700 11px 'DM Mono';color:${m.iconFg}`)}>{m.icon}</span>
                  <div style={st("flex:1;min-width:0")}>
                    <div style={st(`font:700 12px 'Manrope';color:${m.titleColor}`)}>{m.t}</div>
                    <div style={st("font:400 10.5px 'Manrope';color:#66728A")}>{m.s}</div>
                  </div>
                  <span style={st(`font:500 9.5px 'DM Mono';color:${m.tagColor}`)}>{m.tag}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={st("margin-top:12px")}>
            <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#66728A;margin-bottom:8px")}>ACCOUNT &amp; BACKUP</div>
            <div style={st("display:flex;flex-direction:column;gap:7px")}>
              <div style={st("display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
                <span style={st("width:26px;height:26px;flex:none;border-radius:9px;background:rgba(138,156,255,.14);display:flex;align-items:center;justify-content:center;font:700 11px 'DM Mono';color:#A9B6FF")}>GC</span>
                <div style={st("flex:1;min-width:0")}>
                  <div style={st("font:700 12px 'Manrope'")}>Game Center</div>
                  <div style={st(`font:400 10.5px 'Manrope';color:${v.gcSubColor}`)}>{v.gcSub}</div>
                </div>
                <button className="press" onClick={v.gcToggle} style={st(`flex:none;cursor:pointer;padding:7px 12px;border-radius:99px;border:1px solid ${v.gcBtnBd};background:${v.gcBtnBg};font:700 10px 'Manrope';color:${v.gcBtnFg}`)}>{v.gcBtnLabel}</button>
              </div>
              <div style={st("display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
                <span style={st("width:26px;height:26px;flex:none;border-radius:9px;background:rgba(53,227,155,.14);display:flex;align-items:center;justify-content:center;font:700 12px 'DM Mono';color:#35E39B")}>☁</span>
                <div style={st("flex:1;min-width:0")}>
                  <div style={st("font:700 12px 'Manrope'")}>iCloud backup</div>
                  <div style={st(`font:400 10.5px 'Manrope';color:${v.cloudSubColor}`)}>{v.cloudSub}</div>
                </div>
                <button className="press" onClick={v.cloudToggle} style={st(`flex:none;cursor:pointer;padding:7px 12px;border-radius:99px;border:1px solid ${v.cloudBtnBd};background:${v.cloudBtnBg};font:700 10px 'Manrope';color:${v.cloudBtnFg}`)}>{v.cloudBtnLabel}</button>
              </div>
              <div style={st("display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
                <span style={st("width:26px;height:26px;flex:none;border-radius:9px;background:rgba(182,162,255,.14);display:flex;align-items:center;justify-content:center;font:700 11px 'DM Mono';color:#B6A2FF")}>@</span>
                <div style={st("flex:1;min-width:0")}>
                  <div style={st("font:700 12px 'Manrope'")}>Tape name</div>
                  <div style={st("font:500 10.5px 'DM Mono';color:#8892A6")}>{v.handle}</div>
                </div>
                <button className="press" onClick={v.renameHandle} style={st("flex:none;cursor:pointer;padding:7px 12px;border-radius:99px;border:1px solid rgba(221,231,255,.12);background:#111622;font:700 10px 'Manrope';color:#9AA6BD")}>Rename</button>
              </div>
              <div style={st("display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
                <span style={st("width:26px;height:26px;flex:none;border-radius:9px;background:rgba(253,186,77,.14);display:flex;align-items:center;justify-content:center;font:700 12px 'DM Mono';color:#FDBA4D")}>↻</span>
                <div style={st("flex:1;min-width:0")}>
                  <div style={st("font:700 12px 'Manrope'")}>Restore purchase</div>
                  <div style={st("font:400 10.5px 'Manrope';color:#66728A")}>Full album unlock · $1, one time</div>
                </div>
                <button className="press" onClick={v.onRestore} style={st("flex:none;cursor:pointer;padding:7px 12px;border-radius:99px;border:1px solid rgba(221,231,255,.12);background:#111622;font:700 10px 'Manrope';color:#9AA6BD")}>Restore</button>
              </div>
              <button className="press" onClick={v.signOut} style={st("width:100%;text-align:left;cursor:pointer;display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:#0D1119;border:1px solid rgba(221,231,255,.08)")}>
                <span style={st("width:26px;height:26px;flex:none;border-radius:9px;background:rgba(138,156,255,.14);display:flex;align-items:center;justify-content:center;font:700 11px 'DM Mono';color:#A9B6FF")}>→</span>
                <span style={st("flex:1;min-width:0")}>
                  <span style={st("display:block;font:700 12px 'Manrope'")}>Sign out</span>
                  <span style={st("display:block;font:400 10.5px 'Manrope';color:#8892A6")}>Back to email and Gmail code</span>
                </span>
              </button>
              <button className="press" onClick={v.askDelete} style={st("width:100%;text-align:left;cursor:pointer;display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:15px;background:rgba(255,92,122,.06);border:1px solid rgba(255,92,122,.22)")}>
                <span style={st("width:26px;height:26px;flex:none;border-radius:9px;background:rgba(255,92,122,.14);display:flex;align-items:center;justify-content:center;font:700 12px 'DM Mono';color:#FF5C7A")}>✕</span>
                <span style={st("flex:1;min-width:0")}>
                  <span style={st("display:block;font:700 12px 'Manrope';color:#FF5C7A")}>Delete my data</span>
                  <span style={st("display:block;font:400 10.5px 'Manrope';color:#8892A6")}>Cards, streak and rank — gone for good</span>
                </span>
              </button>
            </div>
          </div>

          <div style={st("margin-top:12px;padding:14px 15px;border-radius:18px;background:rgba(255,92,122,.07);border:1px solid rgba(255,92,122,.26)")}>
            <div style={st("font:800 8.5px 'Manrope';letter-spacing:.2em;color:#FF5C7A")}>BLIND SPOT</div>
            <div style={st("font:700 13px 'Manrope';margin-top:5px")}>Overbought RSI in strong trends</div>
            <p style={st("font:400 11.5px/1.55 'Manrope';color:#9AA6BD;margin:4px 0 0;text-wrap:pretty")}>You short 3× more often when RSI clears 70 — but only 38% of those calls land. Strong trends stay overbought.</p>
          </div>
        </div>
      )}

      {v.gcSheetOn && (
        <div style={st("position:absolute;inset:0;z-index:70;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(4,6,11,.82)")}>
          <div className="sheet" style={st("padding:20px 20px 26px;border-radius:28px 28px 0 0;background:linear-gradient(180deg,#131A2A,#0A0D16 42%);border-top:1px solid rgba(138,156,255,.3);box-shadow:0 -26px 60px -18px rgba(0,0,0,.95)")}>
            <div style={st("display:flex;align-items:center;gap:10px")}>
              <span style={st("width:34px;height:34px;flex:none;border-radius:12px;background:rgba(138,156,255,.16);border:1px solid rgba(138,156,255,.42);display:flex;align-items:center;justify-content:center;font:700 12px 'DM Mono';color:#A9B6FF")}>GC</span>
              <div style={st("min-width:0")}>
                <div style={st("font:800 8.5px 'Manrope';letter-spacing:.24em;color:#A9B6FF")}>GAME CENTER</div>
                <div style={st("font:800 19px 'Outfit';letter-spacing:-.02em;margin-top:2px")}>Get on the board</div>
              </div>
            </div>
            <div style={st("display:flex;flex-direction:column;gap:8px;margin-top:14px")}>
              <div style={st("display:flex;gap:10px;align-items:flex-start")}><span style={st("font:500 11px 'DM Mono';color:#35E39B;flex:none")}>✓</span><span style={st("font:400 11.5px/1.5 'Manrope';color:#C6CFE0;flex:1")}>Daily and all-time leaderboards, ranked against every player</span></div>
              <div style={st("display:flex;gap:10px;align-items:flex-start")}><span style={st("font:500 11px 'DM Mono';color:#35E39B;flex:none")}>✓</span><span style={st("font:400 11.5px/1.5 'Manrope';color:#C6CFE0;flex:1")}>Uses the Apple ID on this phone — nothing to create, nothing to remember</span></div>
              <div style={st("display:flex;gap:10px;align-items:flex-start")}><span style={st("font:500 11px 'DM Mono';color:#66728A;flex:none")}>·</span><span style={st("font:400 11.5px/1.5 'Manrope';color:#8892A6;flex:1")}>Your Game Center nickname shows on the board instead of {v.handle}</span></div>
            </div>
            <button className="press" onClick={v.enableGC} style={st("width:100%;margin-top:16px;border:0;cursor:pointer;padding:16px;border-radius:19px;font:700 15px 'Outfit';color:#080A0F;background:linear-gradient(140deg,#A9B6FF,#8A9CFF);box-shadow:0 16px 36px -14px rgba(138,156,255,.8)")}>Continue with Game Center</button>
            <button className="press" onClick={v.hideGC} style={st("width:100%;margin-top:9px;border:0;cursor:pointer;padding:13px;border-radius:17px;font:500 12.5px 'Manrope';color:#66728A;background:none")}>Not now</button>
          </div>
        </div>
      )}

      {v.delOn && (
        <div style={st("position:absolute;inset:0;z-index:72;display:flex;align-items:center;justify-content:center;padding:26px;background:rgba(4,6,11,.86)")}>
          <div className="sheet" style={st("width:100%;padding:20px;border-radius:24px;background:#131A2A;border:1px solid rgba(255,92,122,.35);box-shadow:0 26px 60px -18px rgba(0,0,0,.95)")}>
            <div style={st("font:800 19px 'Outfit';letter-spacing:-.02em;color:#FF5C7A")}>Delete everything?</div>
            <p style={st("font:400 11.5px/1.55 'Manrope';color:#9AA6BD;margin:8px 0 0;text-wrap:pretty")}>{v.cards} cards, your {v.streakDays}-day streak, your skill rating and your leaderboard history. This can't be undone.</p>
            <button className="press" onClick={v.doDelete} style={st("width:100%;margin-top:16px;border:0;cursor:pointer;padding:15px;border-radius:17px;font:700 14px 'Outfit';color:#2A0710;background:linear-gradient(140deg,#FF8098,#FF5C7A)")}>Delete my data</button>
            <button className="press" onClick={v.cancelDelete} style={st("width:100%;margin-top:8px;border:1px solid rgba(221,231,255,.12);cursor:pointer;padding:13px;border-radius:16px;font:700 12.5px 'Manrope';color:#C6CFE0;background:#0D1119")}>Keep my progress</button>
          </div>
        </div>
      )}

      {v.toastOn && (
        <div style={st("position:absolute;left:16px;right:16px;bottom:98px;z-index:80;display:flex;align-items:center;gap:9px;padding:12px 14px;border-radius:15px;background:rgba(19,26,42,.97);border:1px solid rgba(221,231,255,.14);box-shadow:0 18px 40px -16px rgba(0,0,0,.9)")}>
          <span className="gl" style={st("width:6px;height:6px;flex:none;border-radius:99px;background:#35E39B;box-shadow:0 0 10px #35E39B;display:block")}></span>
          <span style={st("font:400 11.5px 'Manrope';color:#E4E9F5")}>{v.toast}</span>
        </div>
      )}

      {v.navOn && (
        <div style={st("display:flex;align-items:stretch;padding:8px 12px 22px;background:linear-gradient(0deg,#0B0E18 40%,rgba(11,14,24,0));border-top:1px solid rgba(221,231,255,.07)")}>
          <button className="press" onClick={v.goPlay} style={st(`flex:1;border:0;background:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;color:${v.navPlay}`)}>
            <span style={st(`width:44px;height:28px;border-radius:10px;background:${v.navPlayBg};display:flex;align-items:center;justify-content:center`)}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><polygon points="10 8 16 12 10 16" fill="currentColor" stroke="none" /></svg>
            </span>
            <span style={st("font:700 9.5px 'Manrope'")}>Play</span>
          </button>
          <button className="press" onClick={v.goRanks} style={st(`flex:1;border:0;background:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;color:${v.navRanks}`)}>
            <span style={st(`width:44px;height:28px;border-radius:10px;background:${v.navRanksBg};display:flex;align-items:center;justify-content:center`)}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6" strokeLinecap="round" /></svg>
            </span>
            <span style={st("font:700 9.5px 'Manrope'")}>Ranks</span>
          </button>
          <button className="press" onClick={v.goYou} style={st(`flex:1;border:0;background:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;color:${v.navYou}`)}>
            <span style={st(`width:44px;height:28px;border-radius:10px;background:${v.navYouBg};display:flex;align-items:center;justify-content:center`)}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeLinecap="round" /><circle cx="12" cy="7" r="4" /></svg>
            </span>
            <span style={st("font:700 9.5px 'Manrope'")}>You</span>
          </button>
        </div>
      )}
    </>
  );
}
