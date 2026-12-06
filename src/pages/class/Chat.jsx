import { useEffect, useMemo, useRef, useState } from 'react';
import { displayName, findAccount, ROLE_LABEL } from '../../lib/accounts.js';
import { newId, putOne, updateOne, saveFile, deleteFiles } from '../../lib/store.js';
import { Back, Paperclip, Poll, Send, Trash, Check, Close, Plus } from '../../components/Icons.jsx';
import { SavedFiles, PendingFiles, useFilePicker } from './Files.jsx';

const at = (d, h, m) => new Date(2026, 11, d, h, m).getTime();

export const dmId = (a, b) => `dm:${[a, b].sort().join('|')}`;

export const SEED_MESSAGES = [
  { id: 'seed-m1', room: 'group', from: 'teacher1', at: at(4, 8, 30), text: '안녕하세요, 우리 반 단체방이에요. 공지와 궁금한 점은 여기에서 편하게 나눠 주세요.' },
  { id: 'seed-m2', room: 'group', from: 'parent1', at: at(4, 8, 42), text: '선생님 안녕하세요! 내일 체육복 입혀서 보내면 될까요?' },
  { id: 'seed-m3', room: 'group', from: 'teacher1', at: at(4, 8, 45), text: '네, 맞아요. 화요일에도 체육복을 입고 오면 돼요.' },
  {
    id: 'seed-m4', room: 'group', from: 'teacher1', at: at(4, 15, 10), text: '',
    poll: {
      q: '12월 학급 파티 간식, 무엇이 좋을까요?', multi: false, closed: false,
      options: [{ id: 'o1', text: '피자' }, { id: 'o2', text: '떡볶이' }, { id: 'o3', text: '과일 도시락' }, { id: 'o4', text: '샌드위치' }],
      votes: { o1: ['student1', 'parent2'], o2: ['student2'] },
    },
  },
  { id: 'seed-m5', room: dmId('teacher1', 'parent1'), from: 'parent1', at: at(3, 17, 20), text: '선생님, 도윤이가 내일 병원 진료가 있어서 1교시 끝나고 등교할 예정이에요.' },
  { id: 'seed-m6', room: dmId('teacher1', 'parent1'), from: 'teacher1', at: at(3, 17, 31), text: '알려 주셔서 고맙습니다. 결석 사유서는 앱에서 올려 주시면 돼요.' },
];

export function roomsFor(me, cls, people) {
  return [
    { id: 'group', name: `${cls} 단체방`, members: people, group: true },
    ...people.filter((a) => a.id !== me.id).map((a) => ({ id: dmId(me.id, a.id), name: displayName(a), members: [me, a], peer: a })),
  ];
}

export function unreadIn(me, messages, reads, roomId) {
  return messages.filter((m) => m.room === roomId && m.from !== me.id && !m.deleted && m.at > (reads[roomId] || 0)).length;
}

const fmtTime = (t) => new Date(t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
const fmtDay = (t) => new Date(t).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const fmtListTime = (t) => (sameDay(t, Date.now()) ? fmtTime(t) : new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }));

function preview(m) {
  if (!m) return '아직 대화가 없어요.';
  if (m.deleted) return '삭제된 메시지입니다.';
  if (m.poll) return `투표: ${m.poll.q}`;
  if (m.text) return m.text;
  if (m.files?.length) return `파일 ${m.files.length}개`;
  return '';
}

export function Avatar({ a, group, size }) {
  if (group) return <span className="cl-av cl-av--group" style={size ? { width: size, height: size } : undefined} aria-hidden="true">반</span>;
  return (
    <span className={`cl-av cl-av--${a?.role || 'none'}`} style={size ? { width: size, height: size } : undefined} aria-hidden="true">
      {a?.name.slice(0, 1) || '?'}
    </span>
  );
}

/* ---- poll ---- */
function PollDialog({ onClose, onCreate }) {
  const [q, setQ] = useState('');
  const [opts, setOpts] = useState(['', '']);
  const [multi, setMulti] = useState(false);
  const filled = opts.map((o) => o.trim()).filter(Boolean);
  const ok = q.trim() && filled.length >= 2;
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="cl-modal" role="dialog" aria-modal="true" aria-label="투표 만들기" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="cl-modal__box"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok) return;
          onCreate({ q: q.trim(), multi, closed: false, options: filled.map((text, i) => ({ id: `o${i + 1}`, text })), votes: {} });
        }}
      >
        <div className="cl-modal__head">
          <h3>투표 만들기</h3>
          <button type="button" className="cl-icon-btn" aria-label="닫기" onClick={onClose}><Close size={22} /></button>
        </div>
        <label className="lg-field"><span>질문</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="무엇을 물어볼까요?" autoFocus /></label>
        <div className="lg-field">
          <span>항목</span>
          <ul className="cl-poll-edit">
            {opts.map((o, i) => (
              <li key={i}>
                <input
                  value={o}
                  onChange={(e) => setOpts((p) => p.map((x, j) => (j === i ? e.target.value : x)))}
                  placeholder={`항목 ${i + 1}`}
                  aria-label={`항목 ${i + 1}`}
                />
                {opts.length > 2 && (
                  <button type="button" className="cl-icon-btn" aria-label={`항목 ${i + 1} 지우기`} onClick={() => setOpts((p) => p.filter((_, j) => j !== i))}><Close size={18} /></button>
                )}
              </li>
            ))}
          </ul>
          {opts.length < 8 && (
            <button type="button" className="cl-add-opt" onClick={() => setOpts((p) => [...p, ''])}><Plus size={12} /> 항목 추가</button>
          )}
        </div>
        <label className="cl-check"><input type="checkbox" checked={multi} onChange={(e) => setMulti(e.target.checked)} /> 여러 개 고를 수 있게 하기</label>
        <div className="cl-modal__foot">
          <button type="button" className="cl-btn cl-btn--line" onClick={onClose}>취소</button>
          <button type="submit" className="cl-btn" disabled={!ok}>투표 올리기</button>
        </div>
      </form>
    </div>
  );
}

function PollCard({ m, me }) {
  const p = m.poll;
  const voters = new Set(Object.values(p.votes).flat());
  const total = voters.size;
  const canClose = !p.closed && (m.from === me.id || me.role === 'teacher');

  const vote = (optId) => updateOne('messages', m.id, (cur) => {
    const cp = cur.poll;
    if (!cp || cp.closed) return cur;
    const votes = Object.fromEntries(Object.entries(cp.votes).map(([k, v]) => [k, [...v]]));
    const had = (votes[optId] || []).includes(me.id);
    if (cp.multi) votes[optId] = (votes[optId] || []).filter((x) => x !== me.id);
    else Object.keys(votes).forEach((k) => { votes[k] = votes[k].filter((x) => x !== me.id); });
    if (!had) votes[optId] = [...(votes[optId] || []), me.id];
    return { ...cur, poll: { ...cp, votes } };
  });
  const close = () => updateOne('messages', m.id, (cur) => ({ ...cur, poll: { ...cur.poll, closed: true } }));

  return (
    <div className={`cl-poll${p.closed ? ' is-closed' : ''}`}>
      <p className="cl-poll__label"><Poll size={16} /> 투표{p.closed && <em>마감</em>}</p>
      <p className="cl-poll__q">{p.q}</p>
      <ul>
        {p.options.map((o) => {
          const vs = p.votes[o.id] || [];
          const mine = vs.includes(me.id);
          const pct = total ? Math.round((vs.length / total) * 100) : 0;
          return (
            <li key={o.id}>
              <button type="button" className={mine ? 'is-mine' : undefined} disabled={p.closed} aria-pressed={mine} onClick={() => vote(o.id)}>
                <span className="cl-poll__bar" style={{ width: `${pct}%` }} />
                <span className="cl-poll__mark">{mine && <Check size={12} />}</span>
                <span className="cl-poll__text">{o.text}</span>
                <span className="cl-poll__count">{vs.length}</span>
              </button>
              {vs.length > 0 && <p className="cl-poll__who">{vs.map((id) => findAccount(id)?.name || '?').join(', ')}</p>}
            </li>
          );
        })}
      </ul>
      <div className="cl-poll__foot">
        <span>{total}명 참여 · {p.multi ? '여러 개 선택' : '하나만 선택'}</span>
        {canClose && <button type="button" onClick={close}>투표 마감</button>}
      </div>
    </div>
  );
}

/* ---- one message ---- */
function Message({ m, me, room, head }) {
  const mine = m.from === me.id;
  const a = findAccount(m.from);
  const canDelete = !m.deleted && (mine || (room.group && me.role === 'teacher'));
  const remove = async () => {
    const msg = mine ? '이 메시지를 삭제할까요? 모든 사람의 대화창에서 지워져요.' : `${displayName(a)}의 메시지를 삭제할까요?`;
    if (!window.confirm(msg)) return;
    const files = m.files || [];
    await updateOne('messages', m.id, (cur) => ({ ...cur, deleted: true, text: '', files: [], poll: null }));
    deleteFiles(files).catch(() => {});
  };
  return (
    <li className={`cl-msg${mine ? ' is-mine' : ''}${head ? ' is-head' : ''}`}>
      {!mine && <div className="cl-msg__av">{head && <Avatar a={a} />}</div>}
      <div className="cl-msg__col">
        {!mine && head && <p className="cl-msg__name">{a?.name} <small>{ROLE_LABEL[a?.role]}</small></p>}
        <div className="cl-msg__row">
          {m.deleted ? (
            <div className="cl-msg__bubble is-deleted">삭제된 메시지입니다.</div>
          ) : (
            <div className="cl-msg__stack">
              {m.poll && <PollCard m={m} me={me} />}
              {m.text && <div className="cl-msg__bubble">{m.text}</div>}
              {m.files?.length > 0 && <SavedFiles files={m.files} />}
            </div>
          )}
          <div className="cl-msg__meta">
            {canDelete && (
              <button type="button" className="cl-msg__del" aria-label="메시지 삭제" title="삭제" onClick={remove}><Trash size={14} /></button>
            )}
            <time dateTime={new Date(m.at).toISOString()}>{fmtTime(m.at)}</time>
          </div>
        </div>
      </div>
    </li>
  );
}

/* ---- one room ---- */
function Conversation({ me, room, messages, onBack, markRead }) {
  const list = useMemo(() => messages.filter((m) => m.room === room.id).sort((x, y) => x.at - y.at), [messages, room.id]);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const scroller = useRef(null);
  const seen = useRef({ room: null, count: 0 });
  const [picker, pick] = useFilePicker((ok, msg) => { setFiles((f) => [...f, ...ok]); setNote(msg); });

  const last = list[list.length - 1];
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  // only count messages as read while the page is actually on screen
  useEffect(() => { if (last && visible) markRead(room.id, last.at); }, [room.id, last?.at, visible]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (seen.current.room !== room.id || list.length > seen.current.count) el.scrollTop = el.scrollHeight;
    seen.current = { room: room.id, count: list.length };
  }, [room.id, list.length]);

  useEffect(() => { setText(''); setFiles([]); setNote(''); }, [room.id]);

  const send = async () => {
    if (busy || (!text.trim() && !files.length)) return;
    setBusy(true);
    try {
      const saved = [];
      for (const f of files) saved.push(await saveFile(f));
      await putOne('messages', { id: newId(), room: room.id, from: me.id, at: Date.now(), text: text.trim(), files: saved });
      setText(''); setFiles([]); setNote('');
    } catch {
      setNote('보내지 못했어요. 브라우저 저장 공간이 부족한지 확인해 주세요.');
    } finally {
      setBusy(false);
    }
  };
  const sendPoll = async (poll) => {
    setPollOpen(false);
    await putOne('messages', { id: newId(), room: room.id, from: me.id, at: Date.now(), text: '', poll });
  };

  let prev = null;
  return (
    <div className="cl-conv">
      <div className="cl-conv__head">
        <button type="button" className="cl-icon-btn cl-conv__back" aria-label="대화 목록" onClick={onBack}><Back size={22} /></button>
        <Avatar a={room.peer} group={room.group} size={36} />
        <div className="cl-conv__title">
          <h3>{room.name}</h3>
          <p>{room.group ? `${room.members.length}명` : '1:1 대화'}</p>
        </div>
      </div>
      <div className="cl-conv__scroll" ref={scroller}>
        {list.length === 0 && <p className="cl-conv__empty">첫 메시지를 보내 보세요.</p>}
        <ul className="cl-msgs">
          {list.map((m) => {
            const newDay = !prev || !sameDay(prev.at, m.at);
            const head = newDay || prev.from !== m.from || m.at - prev.at > 5 * 60 * 1000;
            prev = m;
            return [
              newDay && <li key={`d-${m.id}`} className="cl-day"><span>{fmtDay(m.at)}</span></li>,
              <Message key={m.id} m={m} me={me} room={room} head={head} />,
            ];
          })}
        </ul>
      </div>
      <form className="cl-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <PendingFiles files={files} onRemove={(i) => setFiles((f) => f.filter((_, j) => j !== i))} />
        {note && <p className="cl-compose__note" role="status">{note}</p>}
        <div className="cl-compose__row">
          {picker}
          <button type="button" className="cl-icon-btn" aria-label="파일 보내기" title="파일 보내기" onClick={pick}><Paperclip size={20} /></button>
          <button type="button" className="cl-icon-btn" aria-label="투표 만들기" title="투표 만들기" onClick={() => setPollOpen(true)}><Poll size={20} /></button>
          <textarea
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
            }}
            placeholder="메시지를 입력하세요"
            aria-label="메시지"
          />
          <button type="submit" className="cl-send" aria-label="보내기" disabled={busy || (!text.trim() && !files.length)}><Send size={18} /></button>
        </div>
      </form>
      {pollOpen && <PollDialog onClose={() => setPollOpen(false)} onCreate={sendPoll} />}
    </div>
  );
}

/* ---- the whole chat ---- */
export default function Chat({ me, cls, people, messages, reads, markRead }) {
  const rooms = useMemo(() => roomsFor(me, cls, people), [me, cls, people]);
  const [roomId, setRoomId] = useState('group');
  const [q, setQ] = useState('');
  const room = rooms.find((r) => r.id === roomId);

  const listed = useMemo(() => {
    const lastOf = {};
    messages.forEach((m) => { if (!lastOf[m.room] || m.at > lastOf[m.room].at) lastOf[m.room] = m; });
    const k = q.trim().toLowerCase();
    return rooms
      .filter((r) => !k || r.name.toLowerCase().includes(k) || r.peer?.id.includes(k))
      .map((r) => ({ ...r, last: lastOf[r.id], unread: unreadIn(me, messages, reads, r.id) }))
      .sort((x, y) => (y.group - x.group) || ((y.last?.at || 0) - (x.last?.at || 0)));
  }, [rooms, messages, reads, me, q]);

  return (
    <div className={`cl-chat${room ? ' has-room' : ''}`}>
      <aside className="cl-rooms" aria-label="대화 목록">
        <p className="cl-rooms__title">대화</p>
        {rooms.length > 8 && (
          <input className="cl-search cl-rooms__search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="이름으로 찾기" aria-label="대화 상대 찾기" />
        )}
        <ul>
          {listed.map((r) => (
            <li key={r.id}>
              <button type="button" className={r.id === roomId ? 'is-on' : undefined} aria-current={r.id === roomId} onClick={() => setRoomId(r.id)}>
                <Avatar a={r.peer} group={r.group} />
                <span className="cl-rooms__main">
                  <span className="cl-rooms__name">{r.name}</span>
                  <span className="cl-rooms__last">{preview(r.last)}</span>
                </span>
                <span className="cl-rooms__side">
                  {r.last && <time>{fmtListTime(r.last.at)}</time>}
                  {r.unread > 0 && <span className="cl-badge">{r.unread}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      {room ? (
        <Conversation me={me} room={room} messages={messages} onBack={() => setRoomId(null)} markRead={markRead} />
      ) : (
        <div className="cl-conv cl-conv--none"><p>왼쪽에서 대화방을 골라 주세요.</p></div>
      )}
    </div>
  );
}
