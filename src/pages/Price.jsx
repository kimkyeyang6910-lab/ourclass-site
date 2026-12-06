import { Logo, BRAND } from '../components/Common.jsx';
import { Check } from '../components/Icons.jsx';
import { url } from '../lib/url.js';

const FREE = [
  { h: '지원 OS', items: ['Web, App'] },
  { h: '기본 기능', items: ['설문, 상담, 방과후 신청', '학급관리', '알림장, 가정통신문'] },
  { h: '번역 지원', items: ['게시글 번역'] },
  { h: '광고 노출', items: ['앱 안에 일부 광고 있음'] },
];
const ORG_BASIC = ['교육청·교육지원청 단위 가정통신문 발행 관리', '학교 단위 가정통신문, 알림장, 설문/신청 발행 관리', '설문/신청 결과 통계 데이터 제공', '게시물 열람 상태 확인'];
const ORG_EXTRA = [
  { h: '학교 단체 제공 기능', items: ['고급 설문 분석 리포트', '교육청 통합 로그인 연동'] },
  { h: '커스터마이징', items: ['교육청 단체 운영 방식에 맞춘 커스터마이징 지원'] },
  { h: '번역 지원', items: ['서비스 전체'] },
  { h: '광고 노출', items: ['Ad Free (모든 서비스 광고 없음)'] },
  { h: '장애 대응 서비스', items: ['전담 CS 및 긴급 장애 대응 전용 라인 제공'] },
  { h: '기술지원', items: ['공공기관 보안 가이드 준수 서버', '외부 인증 모듈 적용', '구축형 지원 가능'] },
];

function Group({ h, items, accent }) {
  return (
    <div className="pp-group">
      <h5 className={accent ? 'is-accent' : undefined}>{h}</h5>
      <ul>
        {items.map((t) => <li key={t}><Check size={24} sw={1.8} className="pp-check" /><span>{t}</span></li>)}
      </ul>
    </div>
  );
}

export default function Price() {
  return (
    <>
      <div className="pp-top">
        <div className="pp-top__inner">
          <h1 className="pp-logo"><a href={url('/')} aria-label={`${BRAND} 홈`}><Logo /></a></h1>
        </div>
      </div>
      <div className="pp-page" id="price-plan">
        <header className="pp-head">
          <h2>{BRAND} 도입 및 이용료 안내</h2>
          <p>규모에 맞게 도입할 수 있도록 맞춤형 유료 플랜을 준비했습니다.<br />우리 학교에 맞는 {BRAND} 플랜을 골라 보세요.</p>
        </header>
        <main className="pp-main">
          <section className="pp-card pp-card--free">
            <div className="pp-card__top">
              <div className="pp-card__text">
                <p className="pp-card__name">선생님 개인 또는 개별 학교</p>
                <h4>광고 포함</h4>
                <p className="pp-card__price">무료</p>
              </div>
              <button type="button" className="pp-btn pp-btn--free">시작하기</button>
            </div>
            <div className="pp-card__body">
              {FREE.map((g) => <Group key={g.h} {...g} />)}
            </div>
            <div className="pp-card__foot">
              <button type="button" className="pp-btn pp-btn--outline">시작하기</button>
            </div>
          </section>
          <section className="pp-card pp-card--org">
            <div className="pp-card__top">
              <div className="pp-card__text">
                <p className="pp-card__name">교육청 단위 시스템 도입</p>
                <h4>광고 없음 &amp; 맞춤 구성</h4>
                <p className="pp-card__price">연간 별도 견적</p>
                <small>(학교 당 / VAT 별도 )</small>
              </div>
              <button type="button" className="pp-btn pp-btn--org">도입 문의하기</button>
            </div>
            <div className="pp-card__body">
              <Group h="기본 기능" items={ORG_BASIC} />
              <div className="pp-box">
                {ORG_EXTRA.map((g) => <Group key={g.h} {...g} accent />)}
              </div>
            </div>
            <div className="pp-card__foot">
              <button type="button" className="pp-btn pp-btn--fill">결제하기</button>
              <button type="button" className="pp-btn pp-btn--fill">도입 문의하기</button>
            </div>
          </section>
        </main>
      </div>
      <footer className="mini-footer">
        <div className="mini-footer__inner">
          <ul>
            <li><a>이용약관</a></li>
            <li><a>개인정보처리방침</a></li>
            <li><a>광고 및 제휴문의</a></li>
          </ul>
          <p>ⓒ Sample Edu Corp.</p>
        </div>
      </footer>
    </>
  );
}
