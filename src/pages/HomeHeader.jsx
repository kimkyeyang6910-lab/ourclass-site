import { url } from '../lib/url.js';

export default function HomeHeader() {
  return (
    <header className="home-header">
      <div className="home-header__bar">
        <h1 className="home-header__logo"><a href={url('/')} aria-label="홈으로">학급 대화창</a></h1>
      </div>
    </header>
  );
}
