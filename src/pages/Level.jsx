import { useEffect, useRef, useState } from 'react';
import { Logo, SchoolTabs, Footer, useReveal, useDismiss, BRAND } from '../components/Common.jsx';
import { Share, Menu, Close, School, Check, Plus, ChevronDown, Chat, Phone, ArrowRight } from '../components/Icons.jsx';
import { LEVELS } from './levelData.js';
import { url } from '../lib/url.js';

/* ---------------- header ---------------- */
function LevelHeader({ L }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const targets = ['features', 'reasons', 'start', 'faq', 'app'];
  const goto = (i) => {
    setOpen(false);
    const el = document.getElementById(targets[i] || 'faq');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };
  const share = async () => {
    const data = { title: document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else if (navigator.clipboard) await navigator.clipboard.writeText(location.href);
    } catch { /* cancelled */ }
  };
  return (
    <div className="lv-top" ref={ref}>
      <SchoolTabs active={L.path} />
      <header className="lv-header">
        <div className="lv-header__bar">
          <a href={url('/')} className="lv-header__logo" aria-label={`${BRAND} 홈`}><Logo /></a>
          <nav className="lv-header__nav" aria-label="페이지 메뉴">
            {L.nav.map((n, i) => <button key={n} type="button" onClick={() => goto(i)}>{n}</button>)}
          </nav>
          <div className="lv-header__actions">
            <button type="button" className="lv-share" onClick={share} aria-label="공유"><Share size={16} /><span>공유</span></button>
            <div className="lv-cta-wrap">
              <button type="button" className="lv-cta" onClick={() => goto(2)}>
                <span className="lv-cta__long">{L.cta}</span><span className="lv-cta__short">{L.ctaShort}</span>
              </button>
              <button type="button" className="lv-bubble" onClick={() => goto(2)}>{L.bubble}</button>
            </div>
            <button type="button" className="lv-burger" aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              {open ? <Close size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="lv-drawer">
            {L.nav.map((n, i) => <button key={n} type="button" onClick={() => goto(i)}>{n}</button>)}
          </div>
        )}
      </header>
    </div>
  );
}

/* ---------------- hero ---------------- */
function useStageScale() {
  const [s, setS] = useState(1);
  useEffect(() => {
    const f = () => {
      const w = document.documentElement.clientWidth;
      setS(Math.max(0.24, Math.min(1, 0.3 + (w - 390) / 1510)));
    };
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return s;
}

function FloatCard({ c }) {
  return (
    <div className={`fc fc--${c.kind}`} style={{ left: c.x, top: c.y, width: c.w }}>
      <div className="fc__head"><span className="fc__ic" style={{ background: `${c.icon}22`, color: c.icon }}>●</span>{c.t}</div>
      {c.kind === 'sign' && (
        <div className="fc__sign">
          <div><b>{c.b}</b><small>{c.s}</small><div className="fc__tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div></div>
          <div className="fc__sigbox"><svg viewBox="0 0 60 26"><path d="M4 18c6-10 10 6 16-4s6 10 12 2 8-12 14-6-4 12 8 4" fill="none" stroke="#222" strokeWidth="1.6" strokeLinecap="round" /></svg></div>
        </div>
      )}
      {c.kind === 'sms' && (
        <>
          <div className="fc__row"><b>{c.b}</b><span className="fc__lms">LMS</span></div>
          <div className="fc__bubble">{c.s}<u>{c.link}</u></div>
        </>
      )}
      {c.kind === 'meal' && (<><div className="fc__photo fc__photo--meal" /><small className="fc__small">{c.s}</small></>)}
      {c.kind === 'points' && (
        <>
          <div className="fc__person"><span className="fc__avatar" /><div><b>{c.b}</b><small>{c.s}</small></div></div>
          <div className="fc__faces"><i /><i /><i /><i /><small>+22</small></div>
        </>
      )}
      {c.kind === 'swap' && (
        <>
          <div className="fc__swap"><span>{c.a}</span><em>⇄</em><span className="on">{c.b2}</span></div>
          <small className="fc__small">{c.s}</small>
        </>
      )}
      {c.kind === 'progress' && (
        <>
          <b className="fc__b">{c.b}</b>
          <div className="fc__bar"><i style={{ width: '87%' }} /></div>
          <div className="fc__row"><small>{c.s}</small><span className="fc__pill">{c.tag}</span></div>
        </>
      )}
      {c.kind === 'album' && (
        <>
          <div className="fc__album"><i /><i /><i /></div>
          <b className="fc__b">{c.b}</b><small className="fc__small">{c.s}</small>
        </>
      )}
      {c.kind === 'bars' && (
        <>
          <b className="fc__b">{c.b}</b>
          {c.bars.map(([l, n, p, col]) => (
            <div className="fc__vote" key={l}><div className="fc__row"><small>{l}</small><small>{n}명</small></div><div className="fc__bar"><i style={{ width: `${p}%`, background: col }} /></div></div>
          ))}
        </>
      )}
      {c.kind === 'meds' && c.rows.map(([a, b, tag, col]) => (
        <div className="fc__med" key={a} style={{ '--c': col }}><div><b>{a}</b><small>{b}</small></div><span>{tag}</span></div>
      ))}
      {c.kind === 'meal2' && (
        <div className="fc__meal2"><small>{c.lines.map((l) => <span key={l}>{l}</span>)}</small><div className="fc__photo fc__photo--tray" /></div>
      )}
    </div>
  );
}

function PhoneMock({ phone }) {
  return (
    <div className="lv-phone">
      <div className="lv-phone__status"><b>9:41</b><span>▂▄▆ ◔ ▭</span></div>
      <div className="lv-phone__head"><span className="lv-phone__av">{phone.cls[0]}</span><div><b>{phone.cls}</b><small>{phone.school}</small></div></div>
      <div className="lv-phone__tabs">{phone.tabs.map((t, i) => <span key={t} className={i === 0 ? 'on' : undefined}>{t}</span>)}</div>
      {phone.items.map((it) => (
        <div className="lv-phone__item" key={it.t}>
          <span className="lv-phone__tag">{it.tag}</span>
          <b>{it.t}</b>
          <small>{it.s}</small>
          {it.btns && <div className="lv-phone__btns"><span>{it.btns[0]}</span><span className="on">{it.btns[1]}</span></div>}
        </div>
      ))}
    </div>
  );
}

function Hero({ L }) {
  const H = L.hero;
  const s = useStageScale();
  return (
    <section className="lv-hero" style={{ background: H.bg || L.heroBg, '--pt-d': `${H.pt[0]}px`, '--pt-t': `${H.pt[1]}px`, '--pt-m': `${H.pt[2]}px`, '--h-d': `${H.h[0]}px`, '--h-t': `${H.h[1]}px`, '--h-m': `${H.h[2]}px`, '--btn-gap': `${H.btnGap ?? 30}px` }}>
      <div className="lv-hero__rings" aria-hidden="true" style={{ '--ring': L.ring }}><i /><i /><i /></div>
      <div className="lv-wrap lv-hero__inner">
        <span className="lv-badge"><School size={16} />{H.badge}</span>
        <h1 className="lv-hero__title" style={{ color: L.titleColor }}>
          {H.title.map((line, i) => (
            <span key={i} className="lv-hero__line">
              {line.map((part, j) => (typeof part === 'string' ? <span key={j}>{part}</span> : <em key={j}>{part.hl}</em>))}
            </span>
          ))}
        </h1>
        <p className="lv-hero__text">{H.text[0]}<br className="lv-br" /> {H.text[1]}</p>
        <div className="lv-hero__btns">
          <a href="#start" className="lv-btn lv-btn--primary">{H.btn1} <ArrowRight size={18} /></a>
          <a href="#features" className="lv-btn lv-btn--ghost">{H.btn2}</a>
        </div>
      </div>
      <div className="lv-stage" style={{ width: 1200 * s, height: 480 * s }}>
        <div className="lv-stage__inner" style={{ transform: `scale(${s})` }}>
          <div className="lv-stage__phone"><PhoneMock phone={H.phone} /></div>
          {H.note && (
            <div className="lv-note" style={{ left: H.note.x, top: H.note.y, width: H.note.w }}>
              <div className="lv-note__who"><span className="lv-note__av" /><div><b>{H.note.who}</b><small>{H.note.when}</small></div><span className="lv-note__more">⋮</span></div>
              <span className="lv-note__tag">{H.note.tag}</span>
              <b className="lv-note__t">{H.note.t}</b>
              <p>{H.note.p}</p>
            </div>
          )}
          {H.cards.map((c) => <FloatCard key={c.t + c.x} c={c} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------- sections ---------------- */
const secStyle = (sec) => ({ background: sec.bg, '--h-d': `${sec.h[0]}px`, '--h-t': `${sec.h[1]}px`, '--h-m': `${sec.h[2]}px` });

function MockPanel({ title, rows = 4, accent }) {
  return (
    <div className="lv-mock" style={{ '--accent': accent }}>
      <div className="lv-mock__top"><b>{title}</b><span>진행 중</span></div>
      {Array.from({ length: rows }).map((_, i) => (
        <div className="lv-mock__row" key={i}><span className="lv-mock__dot" /><div><i /><i className="s" /></div><em>{i % 2 ? '완료' : '확인'}</em></div>
      ))}
      <div className="lv-mock__foot"><span>통계 보기</span><span className="on">다시 알림</span></div>
    </div>
  );
}

function Stats({ sec }) {
  return (
    <section className="lv-sec lv-stats" style={secStyle(sec)}>
      <div className="lv-wrap reveal">
        <ul className="lv-stats__list">
          {sec.items.map((s) => <li key={s.l}><strong>{s.n}</strong><p>{s.l}</p></li>)}
        </ul>
      </div>
    </section>
  );
}

function Features({ sec, L }) {
  return (
    <section className="lv-sec lv-features" id="features" style={secStyle(sec)}>
      <div className="lv-wrap">
        <div className="lv-head reveal">
          <h2>{sec.title}</h2>
          <p>{sec.sub}</p>
        </div>
        <div className="lv-chips reveal">
          {sec.chips.map(([c, col], i) => <a key={c} href={`#feat-${i}`} style={{ color: col }}><Check size={14} />{c}</a>)}
        </div>
        {sec.rows.map((r, i) => (
          <div className={`lv-frow reveal${i % 2 ? ' is-flip' : ''}`} id={`feat-${i}`} key={r.t}>
            <div className="lv-frow__text">
              <span className="lv-frow__chip" style={{ color: sec.chips[i]?.[1] }}>{sec.chips[i]?.[0]}</span>
              <h3>{r.t}</h3>
              <p>{r.p}</p>
              <ul>{r.list.map((x) => <li key={x}><Check size={16} />{x}</li>)}</ul>
            </div>
            <div className="lv-frow__visual"><MockPanel title={r.t.split(',')[0]} accent={L.primary} /></div>
          </div>
        ))}
        <div className="lv-extras reveal">
          <h4>{sec.extras.t}</h4>
          <div className="lv-extras__list">
            {sec.extras.cards.map((c) => (
              <div className="lv-extras__card" key={c.t}><span className="lv-extras__ic" /><strong>{c.t}</strong><p>{c.p}</p><span className="lv-extras__more">자세히 보기 <Plus /></span></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Protect({ sec }) {
  return (
    <section className="lv-sec lv-protect" id="reasons" style={secStyle(sec)}>
      <div className="lv-wrap">
        <h2 className="lv-head__h reveal">{sec.eyebrow}</h2>
        <div className="lv-protect__card reveal">
          <div className="lv-protect__text">
            <div className="lv-protect__chips">{sec.chip.map((c, i) => <span key={c} style={{ color: sec.accent }}>{i ? <Phone size={14} /> : <Chat size={14} />}{c}</span>)}</div>
            <h3>{sec.title}</h3>
            <p>{sec.text}</p>
            <div className="lv-protect__cols">
              {sec.cols.map((c) => (
                <div key={c.t}><b>{c.t}</b><ul>{c.items.map((x) => <li key={x}><Check size={13} style={{ color: sec.accent }} />{x}</li>)}</ul></div>
              ))}
            </div>
          </div>
          <div className="lv-protect__visual">
            <div className="lv-chatmock">
              <b>우리 반 학부모방</b>
              <div className="lv-chatmock__msg">내일 현장학습, 8시 40분까지 등교 부탁드립니다.</div>
              <div className="lv-chatmock__msg me">네 알겠습니다!</div>
              <div className="lv-chatmock__vote"><span>참석 · 18표</span><span>불참 · 8표</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Reasons({ sec }) {
  return (
    <section className="lv-sec lv-reasons" style={secStyle(sec)}>
      <div className="lv-wrap">
        <h2 className="lv-head__h reveal">{sec.title}</h2>
        <div className="lv-reasons__list reveal">
          {sec.cards.map((c) => <div key={c.t} className="lv-reasons__card"><span className="lv-reasons__ic"><Check size={21} /></span><h4>{c.t}</h4><p>{c.p}</p></div>)}
        </div>
      </div>
    </section>
  );
}

function Start({ sec, L }) {
  return (
    <section className="lv-sec lv-start" id="start" style={secStyle(sec)}>
      <div className="lv-wrap">
        <div className="lv-head lv-head--light reveal"><h2>{sec.title}</h2><p>{sec.sub}</p></div>
        <div className="lv-start__list reveal">
          {sec.cards.map((c) => (
            <div className="lv-start__card" key={c.t}>
              <strong>{c.t}</strong>
              <small>{c.tag}</small>
              <ol>{c.steps.map(([t, p], i) => <li key={t}><span>{i + 1}</span><div><b>{t}</b><p>{p}</p></div></li>)}</ol>
              <a href="#app" style={{ background: c.alt || L.primary }}>{c.cta}</a>
            </div>
          ))}
        </div>
        <p className="lv-start__contact reveal">{sec.contact}</p>
      </div>
    </section>
  );
}

function Faq({ items }) {
  const [open, setOpen] = useState(-1);
  return (
    <div className="lv-faq">
      {items.map((f, i) => (
        <div className={`lv-faq__item${open === i ? ' is-open' : ''}`} key={f.q}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span>Q. {f.q}</span><ChevronDown size={18} />
          </button>
          <div className="lv-faq__a"><p>{f.a}</p></div>
        </div>
      ))}
    </div>
  );
}

function Final({ sec, L }) {
  return (
    <section className="lv-sec lv-final" style={secStyle(sec)}>
      <div className="lv-wrap">
        <h2 className="lv-head__h reveal" id="faq">자주 묻는 질문</h2>
        <div className="reveal"><Faq items={sec.faq} /></div>
        <div className="lv-app reveal" id="app">
          <div className="lv-app__text">
            <h2>{sec.app.title}</h2>
            <p>{sec.app.text}</p>
            <button type="button" className="lv-app__share" style={{ background: L.primary }}><Share size={14} />공유하기</button>
          </div>
          <div className="lv-app__qr">
            <a href="#" className="lv-qr lv-qr--android" onClick={(e) => e.preventDefault()}><span className="lv-qr__code" /><b>Android</b></a>
            <a href="#" className="lv-qr" style={{ background: L.primary }} onClick={(e) => e.preventDefault()}><span className="lv-qr__code" /><b>iOS</b></a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* kindergarten-only sections */
function KgIntro({ sec, L }) {
  return (
    <section className="lv-sec lv-kgintro" id="features" style={secStyle(sec)}>
      <div className="lv-wrap">
        <h2 className="lv-head__h reveal">{sec.title}</h2>
        <ul className="lv-kgintro__grid reveal">
          {sec.items.map((t) => <li key={t}><span style={{ background: `${L.primary}1a`, color: L.primary }}><Check size={18} /></span>{t}</li>)}
        </ul>
      </div>
    </section>
  );
}

function KgTabs({ sec, L }) {
  const [i, setI] = useState(0);
  const cur = sec.items[i];
  return (
    <section className="lv-sec lv-kgtabs" style={secStyle(sec)}>
      <div className="lv-wrap lv-kgtabs__inner reveal">
        <div className="lv-kgtabs__menu" role="tablist">
          {sec.items.map((t, k) => (
            <button key={t.t} role="tab" type="button" aria-selected={k === i} className={k === i ? 'on' : undefined} onClick={() => setI(k)} style={k === i ? { color: L.primary } : undefined}>{t.t}</button>
          ))}
        </div>
        <div className="lv-kgtabs__panel" role="tabpanel">
          <h3>{cur.t}</h3>
          <p>{cur.p}</p>
          <MockPanel title={cur.t} rows={3} accent={L.primary} />
        </div>
      </div>
    </section>
  );
}

function KgDay({ sec, L }) {
  return (
    <section className="lv-sec lv-kgday" style={secStyle(sec)}>
      <div className="lv-wrap">
        <h2 className="lv-head__h reveal">{sec.title}</h2>
        <ol className="lv-kgday__list">
          {sec.steps.map(([time, t, p]) => (
            <li className="reveal" key={time}><span className="lv-kgday__time" style={{ color: L.primary }}>{time}</span><div><b>{t}</b><p>{p}</p></div></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function KgCards({ sec, id, variant }) {
  return (
    <section className={`lv-sec lv-kgcards lv-kgcards--${variant}`} id={id} style={secStyle(sec)}>
      <div className="lv-wrap">
        <h2 className="lv-head__h reveal">{sec.title}</h2>
        <div className="lv-kgcards__grid">
          {sec.cards.map((c) => <div className="lv-kgcards__card reveal" key={c.t}><h3>{c.t}</h3><p>{c.p}</p></div>)}
        </div>
      </div>
    </section>
  );
}

function KgForm({ sec, L }) {
  const [sent, setSent] = useState(false);
  return (
    <section className="lv-sec lv-kgform" id="start" style={secStyle(sec)}>
      <div className="lv-wrap">
        <div className="lv-head lv-head--light reveal"><h2>{sec.title}</h2><p>{sec.sub}</p></div>
        <form className="lv-kgform__form reveal" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <h3>{sec.formTitle}</h3>
          {sec.fields.map((f) => (
            <label key={f}><span>{f}</span><input type="text" name={f} placeholder={`${f}을(를) 입력해 주세요`} /></label>
          ))}
          <label className="lv-kgform__agree"><input type="checkbox" required /> 개인정보 수집 · 이용에 동의합니다.</label>
          <button type="submit" style={{ background: L.primary }}>{sent ? '신청이 접수되었어요' : '상담 신청하기'}</button>
        </form>
      </div>
    </section>
  );
}

const RENDER = {
  stats: Stats, features: Features, protect: Protect, reasons: Reasons, start: Start, final: Final,
  kgIntro: KgIntro, kgTabs: KgTabs, kgDay: KgDay, kgForm: KgForm,
  kgThree: (p) => <KgCards {...p} id="reasons" variant="three" />, kgSupport: (p) => <KgCards {...p} variant="support" />,
};

export default function Level({ level }) {
  const L = LEVELS[level];
  const root = useRef(null);
  useReveal(level);
  useEffect(() => { document.documentElement.style.setProperty('--school-primary', L.primary); }, [L.primary]);
  return (
    <div className={`lv lv--${level}`} ref={root} style={{ '--school-primary': L.primary, '--school-shadow': L.primaryShadow, '--school-hl': L.highlight }}>
      <LevelHeader L={L} />
      <main>
        <Hero L={L} />
        {L.sections.map((sec, i) => {
          const C = RENDER[sec.kind];
          return <C key={i} sec={sec} L={L} />;
        })}
      </main>
      <Footer />
    </div>
  );
}
