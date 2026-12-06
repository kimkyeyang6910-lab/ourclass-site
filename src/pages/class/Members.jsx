import { useMemo, useRef, useState } from 'react';
import { ROLES, ROLE_LABEL } from '../../lib/accounts.js';
import { readRows, rowsToPeople, saveRoster, resetRoster, templateCsv, peopleCsv } from '../../lib/roster.js';
import { Download, Paperclip, Trash } from '../../components/Icons.jsx';

/* Teacher only: who can sign in. Upload an Excel/CSV list or remove people one by one. */

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Counts({ people }) {
  return (
    <div className="cl-counts">
      {ROLES.map((r) => <span key={r.key} className="cl-tag">{r.label} {people.filter((p) => p.role === r.key).length}명</span>)}
    </div>
  );
}

function PeopleTable({ people, me, onRemove, limit }) {
  const list = limit ? people.slice(0, limit) : people;
  return (
    <div className="cl-table-wrap">
      <table className="cl-table">
        <thead><tr><th>이름</th><th>구분</th><th>아이디</th>{onRemove && <th aria-label="삭제" />}</tr></thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id}>
              <td>{p.name}{me && p.id === me.id && <em className="cl-me">나</em>}</td>
              <td><span className={`cl-role cl-role--${p.role}`}>{ROLE_LABEL[p.role]}</span></td>
              <td className="cl-mono">{p.id}</td>
              {onRemove && (
                <td className="cl-table__act">
                  {p.id !== me.id && <button type="button" className="cl-icon-btn" aria-label={`${p.name} 빼기`} title="빼기" onClick={() => onRemove(p)}><Trash size={16} /></button>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {limit && people.length > limit && <p className="cl-hint">… 외 {people.length - limit}명</p>}
    </div>
  );
}

export default function Members({ me, roster }) {
  const [preview, setPreview] = useState(null); // { file, people, problems }
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const input = useRef(null);
  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? roster.people.filter((p) => p.name.toLowerCase().includes(k) || p.id.includes(k)) : roster.people;
  }, [roster.people, q]);

  const onFile = async (file) => {
    setError(''); setPreview(null);
    if (!file) return;
    setBusy(true);
    try {
      const { people, problems } = rowsToPeople(await readRows(file));
      if (!people.length) setError(problems[0] || '읽을 수 있는 사람이 없어요.');
      else {
        const extra = [];
        if (!people.some((p) => p.id === me.id)) {
          people.unshift({ ...me });
          extra.push(`올리는 선생님(${me.name}, ${me.id})이 목록에 없어서 함께 넣었어요.`);
        }
        setPreview({ file: file.name, people, problems: [...extra, ...problems] });
      }
    } catch (e) {
      setError(e.message || '파일을 읽지 못했어요.');
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true);
    await saveRoster(preview.people, me.id);
    setPreview(null);
    setBusy(false);
  };

  const remove = (p) => {
    if (!window.confirm(`${p.name}(${p.id})을 목록에서 뺄까요? 이 아이디로는 더 이상 로그인할 수 없어요.`)) return;
    saveRoster(roster.people.filter((x) => x.id !== p.id), me.id);
  };

  return (
    <div className="cl-members">
      <section className="cl-panel">
        <div className="cl-panel__head"><h3>엑셀로 한 번에 등록하기</h3></div>
        <p className="cl-text">
          이름, 구분(선생님·학부모·학생), 아이디를 적은 엑셀(.xlsx)이나 CSV 파일을 올리면 그 사람들만 로그인할 수 있어요.
          아이디 칸을 비워 두면 자동으로 만들어 드려요.
        </p>
        <div className="cl-actions">
          <button type="button" className="cl-btn cl-btn--line" onClick={() => download(templateCsv(), '구성원_양식.csv')}><Download size={16} /> 양식 받기</button>
          <input ref={input} type="file" hidden accept=".xlsx,.csv,.tsv,.txt,.xls" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; onFile(f); }} />
          <button type="button" className="cl-btn" disabled={busy} onClick={() => input.current?.click()}><Paperclip size={16} /> {busy ? '읽는 중…' : '파일 올리기'}</button>
        </div>
        {error && <p className="cl-error" role="alert">{error}</p>}

        {preview && (
          <div className="cl-preview">
            <p className="cl-preview__title"><b>{preview.file}</b>에서 {preview.people.length}명을 읽었어요.</p>
            <Counts people={preview.people} />
            {preview.problems.length > 0 && (
              <ul className="cl-problems">{preview.problems.map((t) => <li key={t}>{t}</li>)}</ul>
            )}
            <PeopleTable people={preview.people} limit={30} />
            <p className="cl-hint">저장하면 지금 목록이 이 목록으로 바뀌어요. 목록에 없는 아이디로는 로그인할 수 없어요.</p>
            <div className="cl-actions">
              <button type="button" className="cl-btn cl-btn--line" onClick={() => setPreview(null)}>취소</button>
              <button type="button" className="cl-btn" disabled={busy} onClick={save}>이대로 저장</button>
            </div>
          </div>
        )}
      </section>

      <section className="cl-panel">
        <div className="cl-panel__head">
          <h3>로그인할 수 있는 사람 {roster.people.length}명</h3>
          <button type="button" className="cl-more" onClick={() => download(peopleCsv(roster.people), '구성원_목록.csv')}><Download size={14} /> 목록 내려받기</button>
        </div>
        <Counts people={roster.people} />
        {!roster.custom && <p className="cl-hint">지금은 체험용 계정이에요. 명단 파일을 올리면 실제 반 구성원으로 바뀌어요.</p>}
        <input className="cl-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="이름이나 아이디로 찾기" aria-label="구성원 찾기" />
        <PeopleTable people={shown} me={me} onRemove={roster.custom ? remove : undefined} />
        {roster.custom && (
          <div className="cl-actions cl-actions--end">
            <button
              type="button"
              className="cl-btn cl-btn--line cl-btn--sm"
              onClick={() => { if (window.confirm('올린 명단을 지우고 체험용 계정으로 되돌릴까요?')) resetRoster(); }}
            >
              체험용 계정으로 되돌리기
            </button>
          </div>
        )}
        <p className="cl-hint">명단은 지금 이 브라우저에 저장돼요. 서버를 연결하면 모든 기기에 똑같이 적용돼요.</p>
      </section>
    </div>
  );
}
