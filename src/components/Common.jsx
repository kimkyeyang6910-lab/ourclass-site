import { useEffect, useRef } from 'react';
import { url } from '../lib/url.js';

export const BRAND = '우리교실';

/* Neutral wordmark: a small flag + "Our Class" (placeholder for the original's logo). */
export function Logo() {
  return (
    <svg viewBox="0 0 101 46" role="img" aria-label="OurClass">
      <path d="M29 6v16" stroke="#1e2f5c" strokeWidth="1.6" />
      <path d="M29.5 5.5l8.5 3.2-8.5 3.6z" fill="#b7d334" stroke="#1e2f5c" strokeWidth="1" strokeLinejoin="round" />
      <text x="0" y="36" fontFamily="Pretendard Variable, Pretendard, sans-serif" fontWeight="800" fontSize="21" fill="#0e2251" letterSpacing="-0.6">Our</text>
      <text x="41" y="36" fontFamily="Pretendard Variable, Pretendard, sans-serif" fontWeight="800" fontSize="21" fill="#0e2251" letterSpacing="-0.6">Class</text>
    </svg>
  );
}

export const LEVELS = [
  { path: '/kindergarten', label: '유치원' },
  { path: '/elementary', label: '초등' },
  { path: '/secondary', label: '중·고등' },
];

export function SchoolTabs({ active }) {
  return (
    <nav className="school-tabs" aria-label="학교급">
      <ul>
        {LEVELS.map((l) => (
          <li key={l.path}>
            <a href={url(l.path)} className={active === l.path ? 'is-active' : undefined} aria-current={active === l.path ? 'page' : undefined}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <ul className="site-footer__links">
          <li><a>이용약관</a></li>
          <li><a className="is-primary">개인정보처리방침</a></li>
          <li><a>광고 및 제휴문의</a></li>
        </ul>
        <div>
          <p className="site-footer__company">(주)샘플에듀컴퍼니</p>
          <ul className="site-footer__info">
            <li>대표이사 : 홍길동, 김예시</li>
            <li>주소 : 서울특별시 예시구 샘플로 123-45</li>
            <li>사업자등록번호 : 000-00-00000</li>
            <li>통신판매업신고번호 : 제0000-서울예시-0000호</li>
            <li>이메일 : hello@ourclass.example</li>
            <li>고객센터 : 0000-0000</li>
          </ul>
          <ul className="site-footer__info">
            <li>정보보호 최고책임자 : 이보안 (개발센터)</li>
            <li>이메일 : security@ourclass.example</li>
            <li>연락처 : 00-0000-0000</li>
          </ul>
          <p className="site-footer__copy">Copyright © (주)샘플에듀컴퍼니.All Right Reserved</p>
        </div>
      </div>
    </footer>
  );
}

/* Adds .is-in to every .reveal element inside the page once it scrolls into view. */
export function useReveal(dep) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal:not(.is-in)'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return undefined; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [dep]);
}

/* Closes a pop-up when clicking outside of it or pressing Escape. */
export function useDismiss(open, setOpen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open, setOpen]);
  return ref;
}
