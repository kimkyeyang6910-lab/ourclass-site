import { useState } from 'react';
import { Logo, BRAND } from '../components/Common.jsx';
import { ROLES, ROLE_LABEL, findAccount, setSessionUser } from '../lib/accounts.js';
import { useRoster } from '../lib/roster.js';
import { url } from '../lib/url.js';

function startRole() {
  const r = new URLSearchParams(window.location.search).get('role');
  return ROLES.some((x) => x.key === r) ? r : 'teacher';
}

export default function Login() {
  const roster = useRoster();
  const [role, setRole] = useState(startRole);
  const [id, setId] = useState('');
  const [error, setError] = useState('');
  const isTeacher = role === 'teacher';
  const samples = roster.custom ? [] : roster.people.filter((a) => a.role === 'teacher');

  const submit = (e) => {
    e.preventDefault();
    if (!isTeacher || !roster.ready) return;
    // Sign-in check against the member list only: nothing is sent anywhere and the password is never kept.
    const typed = id.trim().toLowerCase();
    if (!typed) { setError('아이디를 입력해 주세요.'); return; }
    const acc = findAccount(typed);
    if (!acc) {
      setError(roster.custom
        ? '등록된 아이디가 아니에요. 담임 선생님께 아이디를 확인해 주세요.'
        : '등록된 아이디가 아니에요. 아래 체험용 아이디 중 하나를 골라 주세요.');
      return;
    }
    if (acc.role !== role) {
      setError(`${ROLE_LABEL[acc.role]} 아이디예요. 위에서 '${ROLE_LABEL[acc.role]}'을 고르고 다시 로그인해 주세요.`);
      return;
    }
    setSessionUser(acc.id);
    window.location.href = url('/class');
  };

  return (
    <div className="lg">
      <header className="lg-top">
        <h1 className="lg-logo"><a href={url('/')} aria-label={`${BRAND} 홈`}><Logo /></a></h1>
      </header>
      <main className="lg-main">
        <form className="lg-card" onSubmit={submit} noValidate>
          <h2>{BRAND} 로그인</h2>
          <div className="lg-roles" role="tablist" aria-label="회원 종류">
            {ROLES.map((r) => (
              <button
                key={r.key}
                type="button"
                role="tab"
                aria-selected={role === r.key}
                className={role === r.key ? 'is-on' : undefined}
                onClick={() => { setRole(r.key); setError(''); }}
              >
                {r.label}
              </button>
            ))}
          </div>
          {isTeacher ? (
            <>
              <label className="lg-field">
                <span>아이디</span>
                <input value={id} onChange={(e) => { setId(e.target.value); setError(''); }} placeholder="아이디" autoComplete="username" autoCapitalize="none" />
              </label>
              <label className="lg-field">
                <span>비밀번호</span>
                <input type="password" placeholder="비밀번호" autoComplete="current-password" />
              </label>
              {error && <p className="lg-error" role="alert">{error}</p>}
              <button type="submit" className="lg-submit" disabled={!roster.ready}>로그인</button>
              <div className="lg-links">
                <a href="#">아이디 찾기</a><i />
                <a href="#">비밀번호 찾기</a><i />
                <a href="#">회원가입</a>
              </div>
              {roster.custom ? (
                <div className="lg-note">
                  <p>선생님이 등록한 아이디로만 로그인할 수 있어요. 아직은 서버가 없어서 비밀번호는 확인하지 않아요.</p>
                </div>
              ) : (
                <div className="lg-note">
                  <p>체험용 아이디를 누르고 로그인하세요. 비밀번호는 아무거나 넣어도 돼요.</p>
                  <div className="lg-samples">
                    {samples.map((a) => (
                      <button key={a.id} type="button" className={id === a.id ? 'is-on' : undefined} onClick={() => { setId(a.id); setError(''); }}>
                        {a.id}<small>{a.name}</small>
                      </button>
                    ))}
                  </div>
                  <p>대화와 게시물은 이 브라우저에 저장돼요. 다른 탭에서 다른 아이디로 로그인하면 서로 대화할 수 있어요.</p>
                </div>
              )}
            </>
          ) : (
            <div className="lg-note" role="status">
              <p>{ROLE_LABEL[role]} 로그인은 준비 중입니다.</p>
              <p>문자 인증이 연결되면 담임 선생님이 미리 등록한 전화번호로 로그인할 수 있어요.</p>
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
