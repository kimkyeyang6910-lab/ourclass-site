import HomeHeader from './HomeHeader.jsx';
import { BRAND } from '../components/Common.jsx';
import { ArrowRight, ChevronRight } from '../components/Icons.jsx';
import { LoginArt } from './HomeArt.jsx';
import { url } from '../lib/url.js';

const LOGINS = [
  { kind: 'teacher', title: '선생님, 교직원', desc: ['선생님 계정 하나로', '자녀의 학부모로도', '함께 쓸 수 있어요.'], mbr: 2 },
  { kind: 'parents', title: '학부모', desc: ['학부모이자 선생님이라면,', '선생님 계정으로 시작하세요.'] },
  { kind: 'student', title: '학생', desc: ['유치원, 초중고, 대학교'] },
];

function Intro() {
  return (
    <section className="h-intro">
      <div className="h-intro__inner">
        <div className="h-intro__heading">
          <h2><span>우리가 함께하는 </span></h2>
          <h2><span>새로운 교실 {BRAND}</span></h2>
        </div>
        <div className="h-intro__cards">
          {LOGINS.map((l) => (
            <div className="h-login" key={l.kind}>
              <button type="button" className="h-login__btn" onClick={() => { window.location.href = url(`/login?role=${l.kind}`); }}>
                <div className="h-login__text">
                  <strong>{l.title}</strong>
                  <span className="icon-arrow">
                    <span>로그인 하기</span>
                    <ChevronRight className="icon-arrow__chev" />
                    <span className="icon-arrow__circle"><ArrowRight size={20} /></span>
                  </span>
                  <p>
                    {l.desc.map((d, i) => (
                      <span key={i}>
                        {i > 0 && <br className={l.mbr === i ? 'm-br' : undefined} />}
                        {i > 0 && l.mbr === i ? ' ' : ''}
                        {d}
                      </span>
                    ))}
                  </p>
                </div>
                <LoginArt kind={l.kind} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a href="#main-content" className="skip-link">본문 바로가기</a>
      <HomeHeader />
      <main id="main-content">
        <Intro />
      </main>
    </>
  );
}
