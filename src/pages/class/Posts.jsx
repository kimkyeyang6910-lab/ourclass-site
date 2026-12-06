import { useEffect, useState } from 'react';
import { CLASS_SIZE, displayName, findAccount } from '../../lib/accounts.js';
import { newId, putOne, updateOne, deleteOne, saveFile, deleteFiles } from '../../lib/store.js';
import { ChevronDown, Close, Paperclip, Trash } from '../../components/Icons.jsx';
import { SavedFiles, PendingFiles, useFilePicker } from './Files.jsx';

/* 알림장 (class notices): teachers post, everyone reads. */

const dec = (d, h = 9) => new Date(2026, 11, d, h).getTime();

export const SEED_POSTS = [
  { id: 'seed-n1', board: 'notice', author: 'teacher1', at: dec(4), title: '다음 주 준비물 안내', body: '월요일 미술 시간에 쓸 색종이와 풀을 챙겨 주세요. 화요일은 체육복을 입고 등교합니다.', readBase: 22, reads: {} },
  { id: 'seed-n2', board: 'notice', author: 'teacher1', at: dec(3), title: '겨울방학 생활 안내', body: '방학 중 안전 수칙과 독서 기록장 작성 방법을 안내드립니다. 기록장은 개학날 제출합니다.', readBase: 23, reads: {} },
  { id: 'seed-n3', board: 'notice', author: 'teacher1', at: dec(1), title: '학급 도서 대출 시작', body: '교실 뒤 책장에서 한 번에 두 권까지 빌릴 수 있어요. 대출 기간은 일주일입니다.', readBase: 19, reads: {} },
];

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
export const fmtDate = (t) => { const d = new Date(t); return `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} (${DOW[d.getDay()]})`; };

export const byBoard = (posts, board) => posts.filter((p) => p.board === board).sort((a, b) => b.at - a.at);

async function removePost(p) {
  if (!window.confirm(`'${p.title}' 글을 삭제할까요?`)) return;
  await deleteOne('posts', p.id);
  deleteFiles(p.files).catch(() => {});
}

/* ---- teacher: write a notice ---- */
export function PostCompose({ me, onClose, onSaved }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [files, setFiles] = useState([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [picker, pick] = useFilePicker((ok, msg) => { setFiles((f) => [...f, ...ok]); setNote(msg); });
  const ok = title.trim() && !busy;

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);

  const save = async (e) => {
    e.preventDefault();
    if (!ok) return;
    setBusy(true);
    try {
      const saved = [];
      for (const f of files) saved.push(await saveFile(f));
      await putOne('posts', { id: newId(), board: 'notice', author: me.id, at: Date.now(), title: title.trim(), body: body.trim(), files: saved, readBase: 0, reads: {} });
      onSaved();
    } catch {
      setNote('올리지 못했어요. 브라우저 저장 공간이 부족한지 확인해 주세요.');
      setBusy(false);
    }
  };

  return (
    <div className="cl-modal" role="dialog" aria-modal="true" aria-label="새 알림장 올리기" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="cl-modal__box" onSubmit={save}>
        <div className="cl-modal__head">
          <h3>새 알림장 올리기</h3>
          <button type="button" className="cl-icon-btn" aria-label="닫기" onClick={onClose}><Close size={22} /></button>
        </div>
        <label className="lg-field"><span>제목</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목을 입력하세요" autoFocus /></label>
        <label className="lg-field"><span>내용</span><textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="학부모님과 학생에게 전할 내용을 적어 주세요" /></label>
        <div className="lg-field">
          <span>첨부 파일</span>
          {picker}
          <button type="button" className="cl-btn cl-btn--line cl-btn--sm" onClick={pick}><Paperclip size={14} /> 파일 고르기</button>
          <PendingFiles files={files} onRemove={(i) => setFiles((f) => f.filter((_, j) => j !== i))} />
          {note && <p className="cl-hint" role="status">{note}</p>}
        </div>
        <div className="cl-modal__foot">
          <button type="button" className="cl-btn cl-btn--line" onClick={onClose}>취소</button>
          <button type="submit" className="cl-btn" disabled={!ok}>{busy ? '올리는 중…' : '올리기'}</button>
        </div>
      </form>
    </div>
  );
}

/* ---- notice list ---- */
export function PostList({ posts, me, open, setOpen }) {
  if (!posts.length) return <p className="cl-empty">아직 올라온 글이 없어요.</p>;
  const toggle = (p) => {
    const next = open === p.id ? null : p.id;
    setOpen(next);
    if (next && me.role !== 'teacher' && !p.reads?.[me.id]) {
      updateOne('posts', p.id, (cur) => ({ ...cur, reads: { ...(cur.reads || {}), [me.id]: Date.now() } })).catch(() => {});
    }
  };
  return (
    <ul className="cl-list">
      {posts.map((p) => {
        const isNew = me.role !== 'teacher' && !p.reads?.[me.id];
        return (
          <li key={p.id} className={open === p.id ? 'is-open' : undefined}>
            <button type="button" className="cl-row" aria-expanded={open === p.id} onClick={() => toggle(p)}>
              <span className="cl-row__date">{fmtDate(p.at)}</span>
              <span className="cl-row__title">
                {isNew && <em className="cl-new">N</em>}
                {p.title}
                {p.files?.length > 0 && <Paperclip size={14} className="cl-row__clip" />}
              </span>
              {me.role === 'teacher' && (
                <span className="cl-tag">읽음 {Math.min(CLASS_SIZE, (p.readBase || 0) + Object.keys(p.reads || {}).length)}/{CLASS_SIZE}</span>
              )}
              <ChevronDown size={18} className="cl-row__chev" />
            </button>
            {open === p.id && (
              <div className="cl-row__body">
                {p.body && <p>{p.body}</p>}
                <SavedFiles files={p.files} />
                <div className="cl-row__actions">
                  <span className="cl-row__by">{displayName(findAccount(p.author))}</span>
                  {me.role === 'teacher' && (
                    <button type="button" className="cl-btn cl-btn--line cl-btn--sm" onClick={() => removePost(p)}><Trash size={14} /> 삭제</button>
                  )}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
