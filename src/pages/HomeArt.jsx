/* Simple drawn stand-ins for the original's illustrations and app screenshots. */
import { Back, Menu, Clock, Paperclip, Smile, Send } from '../components/Icons.jsx';

export function LoginArt({ kind }) {
  if (kind === 'teacher') {
    return (
      <svg className="login-art" viewBox="0 0 300 250" aria-hidden="true">
        <rect x="190" y="36" width="34" height="26" rx="4" fill="#ff5c7c" transform="rotate(-14 207 49)" />
        <rect x="232" y="80" width="40" height="8" rx="4" fill="#ffc93c" transform="rotate(38 252 84)" />
        <path d="M262 52l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#7fe0e0" />
        <circle cx="105" cy="112" r="34" fill="#ffd9c2" />
        <path d="M71 106c0-26 22-38 40-36 18 2 30 16 28 30-14-8-38-10-68 6z" fill="#1d1d2b" />
        <rect x="70" y="146" width="96" height="70" rx="34" fill="#8fd0ff" />
        <circle cx="168" cy="150" r="28" fill="#ffd9c2" />
        <path d="M140 146c0-20 18-30 32-28 14 2 26 14 22 30-12-8-30-10-54-2z" fill="#1d1d2b" />
        <rect x="138" y="178" width="92" height="72" rx="30" fill="#dba7ff" />
        <path d="M20 250l26-80h108l-12 80z" fill="#a9c6ff" />
        <rect x="30" y="246" width="140" height="4" fill="#28324f" />
      </svg>
    );
  }
  if (kind === 'parents') {
    return (
      <svg className="login-art" viewBox="0 0 300 250" aria-hidden="true">
        <path d="M150 20l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="#ff8ad1" />
        <rect x="222" y="24" width="24" height="20" rx="3" fill="#7fe0c8" transform="rotate(18 234 34)" />
        <circle cx="196" cy="62" r="17" fill="#ffd54a" />
        <rect x="189" y="78" width="14" height="12" rx="2" fill="#6b6b6b" />
        <circle cx="108" cy="104" r="34" fill="#ffd9c2" />
        <path d="M74 100c0-26 20-40 40-38 18 2 30 18 26 34-14-10-40-12-66 4z" fill="#1d1d2b" />
        <circle cx="66" cy="92" r="14" fill="#1d1d2b" />
        <path d="M20 250c0-70 34-108 92-108s84 38 92 108z" fill="#ffd66b" />
        <circle cx="222" cy="150" r="28" fill="#ffd9c2" />
        <path d="M194 146c0-20 16-32 32-30 14 2 26 14 22 30-12-8-32-10-54 0z" fill="#1d1d2b" />
        <path d="M176 250c0-50 22-74 50-74s50 24 50 74z" fill="#4d7cf0" />
        <rect x="0" y="236" width="300" height="14" fill="#e8ebf2" />
      </svg>
    );
  }
  return (
    <svg className="login-art" viewBox="0 0 300 250" aria-hidden="true">
      <circle cx="122" cy="40" r="10" fill="none" stroke="#7fd3f0" strokeWidth="7" />
      <circle cx="200" cy="30" r="9" fill="none" stroke="#e7a8ff" strokeWidth="7" />
      <path d="M150 52v22" stroke="#8fb8ff" strokeWidth="8" strokeLinecap="round" />
      <circle cx="80" cy="118" r="30" fill="#ffd9c2" />
      <path d="M50 114c0-24 18-34 34-32 16 2 28 14 24 30-14-8-34-10-58 2z" fill="#1d1d2b" />
      <path d="M30 250c0-56 22-90 52-90s52 34 52 90z" fill="#ff8fc8" />
      <rect x="14" y="190" width="54" height="40" rx="3" fill="#ffd54a" transform="rotate(-18 41 210)" />
      <circle cx="200" cy="118" r="30" fill="#ffd9c2" />
      <path d="M170 112c0-22 18-34 34-32 16 2 28 14 24 30-14-8-34-10-58 2z" fill="#1d1d2b" />
      <path d="M154 96c22-34 70-34 94 0" fill="none" stroke="#ff5c7c" strokeWidth="6" />
      <path d="M150 250c0-56 22-90 52-90s52 34 52 90z" fill="#a99cff" />
      <rect x="168" y="190" width="66" height="60" rx="6" fill="#b8b0ff" />
    </svg>
  );
}

/* Phone frame: content is sized in em so it scales with the frame's font size. */
export function PhoneFrame({ className = '', children }) {
  return <div className={`phone-frame ${className}`}>{children}</div>;
}

export function ChatScreen() {
  return (
    <div className="chat-screen">
      <div className="chat-screen__top">
        <Back size="1.4em" />
        <strong>김하늘 선생님</strong>
        <Menu size="1.4em" />
      </div>
      <div className="chat-screen__info">
        <Clock size="1em" />
        <div>
          <b>대화 가능시간</b>
          <span>월, 화, 수, 목, 금 08:00~18:00</span>
        </div>
      </div>
      <div className="chat-screen__body" />
      <div className="chat-screen__bottom">
        <Paperclip size="1.5em" />
        <div className="chat-screen__input"><Smile size="1.4em" /></div>
        <Send size="1.5em" />
      </div>
    </div>
  );
}

export function FormScreen() {
  return (
    <div className="form-screen">
      <div className="form-screen__top">
        <Back size="1.4em" />
        <span className="form-screen__title">신청서(3) <em>수정</em></span>
      </div>
      <h4>현장체험학습 신청서</h4>
      <table className="form-screen__sign">
        <tbody>
          <tr><th rowSpan="2">결<br />재</th><td>담임</td><td>부장</td><td>교감</td></tr>
          <tr><td /><td /><td /></tr>
        </tbody>
      </table>
      <table className="form-screen__table">
        <tbody>
          <tr><th>학생명</th><td>이서준</td><th>학년반</th><td>1학년 3반</td></tr>
          <tr><th>기 간</th><td colSpan="3">2026년 5월 14일(목)</td></tr>
          <tr><th>목적지</th><td colSpan="3" /></tr>
          <tr><th>체험학습</th><td colSpan="3">가족과 함께하는 지역 탐방</td></tr>
          <tr className="tall"><th>계 획</th><td colSpan="3"><div className="box" /></td></tr>
          <tr><th>인솔자</th><td colSpan="3" /></tr>
        </tbody>
      </table>
      <p className="form-screen__note">위와 같이 현장체험학습을 신청하오니<br />허락하여 주시기 바랍니다.</p>
      <p className="form-screen__date">2026년 5월 7일<br />보호자 이영희 (인)</p>
      <p className="form-screen__school">샘플초등학교 <small>학교장 귀하</small></p>
    </div>
  );
}

const SLIDE_ART = {
  알림장: 'notice', 앨범: 'album', 과제제출: 'homework', 급식: 'meal', 결석사유서: 'form',
  설문: 'survey', 가정통신문: 'letter', 이벤트: 'event', 다국어지원: 'lang', 학사일정: 'calendar',
};

export function SlideScreen({ name }) {
  const kind = SLIDE_ART[name];
  return (
    <div className={`slide-screen slide-screen--${kind}`}>
      <div className="slide-screen__top">
        <Back size="1.3em" />
        <strong>1학년 3반</strong>
        <span className="pill">학급페이지</span>
      </div>
      <div className="slide-screen__tabs">
        {['전체', name, '앨범', '과제게시판'].filter((t, i, a) => a.indexOf(t) === i).slice(0, 4).map((t) => (
          <span key={t} className={t === name ? 'on' : undefined}>{t}</span>
        ))}
      </div>
      <div className="slide-screen__card">
        <span className="tag">{name}</span>
        <b>5월 7일 (목) {name}</b>
        <small>선생님이 새 글을 올렸어요.</small>
      </div>
      <div className="slide-screen__body">
        <b>{name} 안내</b>
        <i /><i /><i className="short" />
        <div className="slide-screen__visual" />
        <i /><i className="short" />
      </div>
    </div>
  );
}
