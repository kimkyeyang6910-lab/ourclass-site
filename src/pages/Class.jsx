import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo, BRAND, useDismiss } from '../components/Common.jsx';
import { ChevronDown, Plus, Bell, Close } from '../components/Icons.jsx';
import { ROLE_LABEL, displayName, findAccount, getSessionUser, setSessionUser, clearSessionUser } from '../lib/accounts.js';
import { useStore, seedOnce } from '../lib/store.js';
import { useRoster } from '../lib/roster.js';
import { url } from '../lib/url.js';
import { notifyState, notifyOn, turnOn, turnOff, showNotice, registerWorker, NOTIFY_HELP } from '../lib/notify.js';
import Chat, { SEED_MESSAGES, roomsFor, unreadIn, Avatar } from './class/Chat.jsx';
import { SEED_POSTS, PostCompose, PostList, byBoard } from './class/Posts.jsx';
import Members from './class/Members.jsx';

/* Class space shown after sign-in: chat, notices, and (teachers) the member list. */

const TABS = [
  { key: 'chat', label: '대화' },
  { key: 'notice', label: '알림장' },
  { key: 'members', label: '구성원', teacher: true },
];

const CLASSES = ['3학년 2반', '방과후 과학반'];

function hashTab(me) {
  const h = window.location.hash.replace('#', '');
  const t = TABS.find((x) => x.key === h);
  return t && (!t.teacher || me.role === 'teacher') ? h : 'chat';
}

/* when each room was last read, per person, kept in this browser */
function useReads(uid) {
  const key = `oc-read:${uid}`;
  const [reads, setReads] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  });
  const markRead = useCallback((room, t) => {
    setReads((r) => {
      if ((r[room] || 0) >= t) return r;
      const next = { ...r, [room]: t };
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, [key]);
  return [reads, markRead];
}

const inMyRooms = (room, me) => room === 'group' || (room.startsWith('dm:') && room.slice(3).split('|').includes(me.id));

function messageText(m) {
  if (m.poll) return `투표: ${m.poll.q}`;
  if (m.text) return m.text;
  if (m.files?.length) return `파일 ${m.files.length}개를 보냈어요.`;
  return '새 메시지';
}

export default function ClassHome() {
  const roster = useRoster();
  const me = roster.ready ? getSessionUser() : null;
  useEffect(() => {
    if (!roster.ready) return;
    if (!me) window.location.replace(url('/login'));
    else setSessionUser(me.id);
  }, [roster.ready, me]);
  return me ? <ClassSpace me={me} roster={roster} /> : null;
}

function ClassSpace({ me, roster }) {
  const [tab, setTab] = useState(() => hashTab(me));
  const [cls, setCls] = useState(CLASSES[0]);
  const [clsOpen, setClsOpen] = useState(false);
  const [openPost, setOpenPost] = useState(null);
  const [compose, setCompose] = useState(false);
  const [bell, setBell] = useState(() => notifyOn(me.id));
  const [bar, setBar] = useState('');
  const [messages, msgReady] = useStore('messages');
  const [posts] = useStore('posts');
  const [reads, markRead] = useReads(me.id);
  const clsRef = useDismiss(clsOpen, setClsOpen);
  const seen = useRef(null);
  const tabs = TABS.filter((t) => !t.teacher || me.role === 'teacher');

  useEffect(() => {
    seedOnce('posts', SEED_POSTS).catch(() => {});
    seedOnce('messages', SEED_MESSAGES).catch(() => {});
    if (notifyOn(me.id)) registerWorker();
  }, [me.id]);

  useEffect(() => {
    const on = () => setTab(hashTab(me));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, [me]);

  /* new messages from others → notification while the page is in the background */
  useEffect(() => {
    if (!msgReady) return;
    const latest = messages.reduce((n, m) => Math.max(n, m.at), 0);
    if (seen.current === null) { seen.current = latest; return; }
    const fresh = messages.filter((m) => m.at > seen.current && m.from !== me.id && !m.deleted && inMyRooms(m.room, me));
    seen.current = Math.max(seen.current, latest);
    if (!fresh.length || !document.hidden || !notifyOn(me.id)) return;
    fresh.slice(-3).forEach((m) => {
      const who = displayName(findAccount(m.from));
      showNotice({
        title: m.room === 'group' ? `${cls} 단체방 · ${who}` : who,
        body: messageText(m).slice(0, 120),
        tag: m.room,
        link: url('/class#chat'),
      }).catch(() => {});
    });
  }, [messages, msgReady, me, cls]);

  const go = (k) => {
    if (window.location.hash.replace('#', '') !== k) window.location.hash = k;
    setTab(k);
    setOpenPost(null);
    window.scrollTo({ top: 0 });
  };
  const logout = () => {
    clearSessionUser();
    window.location.href = url('/');
  };
  const toggleBell = async () => {
    if (bell) { turnOff(me.id); setBell(false); setBar('새 메시지 알림을 껐어요.'); return; }
    const res = await turnOn(me.id);
    if (res === 'on') { setBell(true); setBar('새 메시지 알림을 켰어요. 이 화면을 닫지 않고 다른 앱을 쓰는 동안에도 알림이 와요.'); return; }
    setBar(NOTIFY_HELP[res] || NOTIFY_HELP[notifyState()] || '알림을 켜지 못했어요.');
  };

  const unread = roomsFor(me, cls, roster.people).reduce((n, r) => n + unreadIn(me, messages, reads, r.id), 0);
  const notices = byBoard(posts, 'notice');
  const unreadNotices = me.role === 'teacher' ? 0 : notices.filter((p) => !p.reads?.[me.id]).length;
  const title = TABS.find((t) => t.key === tab).label;

  useEffect(() => {
    document.title = `${unread > 0 ? `(${unread}) ` : ''}우리 반 | ${BRAND}`;
  }, [unread]);

  return (
    <div className={`cl${tab === 'chat' ? ' cl--chat' : ''}`}>
      <header className="cl-top">
        <div className="cl-top__inner">
          <h1 className="cl-logo"><a href={url('/')} aria-label={`${BRAND} 홈`}><Logo /></a></h1>
          <div className="cl-class" ref={clsRef}>
            <button type="button" className="cl-class__btn" aria-expanded={clsOpen} onClick={() => setClsOpen((o) => !o)}>
              {cls}<ChevronDown size={18} />
            </button>
            {clsOpen && (
              <ul className="cl-class__menu">
                {CLASSES.map((c) => (
                  <li key={c}>
                    <button type="button" className={c === cls ? 'is-on' : undefined} onClick={() => { setCls(c); setClsOpen(false); }}>{c}</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="cl-user">
            <button
              type="button"
              className={`cl-icon-btn cl-bell${bell ? ' is-on' : ''}`}
              aria-pressed={bell}
              aria-label={bell ? '새 메시지 알림 끄기' : '새 메시지 알림 켜기'}
              title={bell ? '알림 켜짐' : '알림 꺼짐'}
              onClick={toggleBell}
            >
              <Bell size={20} off={!bell} />
            </button>
            <Avatar a={me} size={36} />
            <span className="cl-user__name">{me.name}<small>{ROLE_LABEL[me.role]} · {me.id}</small></span>
            <button type="button" className="cl-btn cl-btn--line cl-btn--sm" onClick={logout}>로그아웃</button>
          </div>
        </div>
      </header>

      <div className="cl-body">
        <nav className="cl-nav" aria-label="학급 메뉴">
          <ul>
            {tabs.map((t) => (
              <li key={t.key}>
                <button type="button" className={tab === t.key ? 'is-on' : undefined} aria-current={tab === t.key ? 'page' : undefined} onClick={() => go(t.key)}>
                  {t.label}
                  {t.key === 'chat' && unread > 0 && <span className="cl-badge">{unread > 99 ? '99+' : unread}</span>}
                  {t.key === 'notice' && unreadNotices > 0 && <span className="cl-badge">{unreadNotices}</span>}
                  {t.key === 'members' && <span className="cl-count">{roster.people.length}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="cl-main" id="main-content">
          {bar && (
            <div className="cl-bar" role="status">
              <Bell size={16} />
              <p>{bar}</p>
              <button type="button" className="cl-icon-btn" aria-label="닫기" onClick={() => setBar('')}><Close size={16} /></button>
            </div>
          )}
          <div className="cl-main__head">
            <div>
              <p className="cl-crumb">{cls}</p>
              <h2>{title}</h2>
            </div>
            {me.role === 'teacher' && tab === 'notice' && (
              <button type="button" className="cl-btn" onClick={() => setCompose(true)}><Plus size={12} /> 새 글 올리기</button>
            )}
          </div>

          {tab === 'chat' && <Chat me={me} cls={cls} people={roster.people} messages={messages} reads={reads} markRead={markRead} />}
          {tab === 'notice' && (
            <section className="cl-panel">
              <div className="cl-panel__head"><h3>알림장 {notices.length}</h3></div>
              <PostList posts={notices} me={me} open={openPost} setOpen={setOpenPost} />
            </section>
          )}
          {tab === 'members' && me.role === 'teacher' && <Members me={me} roster={roster} />}
        </main>
      </div>
      {compose && (
        <PostCompose
          me={me}
          onClose={() => setCompose(false)}
          onSaved={() => { setCompose(false); go('notice'); }}
        />
      )}
    </div>
  );
}
