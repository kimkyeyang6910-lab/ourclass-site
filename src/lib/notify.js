import { url } from './url.js';

/*
 * Phone/computer notifications for new messages.
 *
 * Now: when the site is open in the background (another app or tab is in front), a
 * notification pops up for each new message.
 * With a server: set VITE_PUSH_PUBLIC_KEY (the server's VAPID public key) when building and
 * send the saved subscription to the server; the server can then push messages even when
 * the site is closed. The service worker (public/sw.js) already shows those pushes.
 */

const PUSH_KEY = import.meta.env.VITE_PUSH_PUBLIC_KEY || '';
const prefKey = (uid) => `oc-notify:${uid}`;

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

/* what this browser can do: 'ok' | 'ios-home' | 'insecure' | 'unsupported' | 'blocked' */
export function notifyState() {
  if (!window.isSecureContext) return 'insecure';
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return isIos() && !isStandalone() ? 'ios-home' : 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  return 'ok';
}

export const NOTIFY_HELP = {
  'ios-home': '아이폰·아이패드는 Safari에서 공유 버튼 → "홈 화면에 추가"를 한 뒤, 홈 화면의 아이콘으로 열어야 알림을 켤 수 있어요.',
  insecure: '알림은 https 주소(또는 내 컴퓨터)에서만 켤 수 있어요.',
  unsupported: '이 브라우저는 알림을 지원하지 않아요. 크롬이나 사파리 최신 버전을 써 주세요.',
  blocked: '이 사이트의 알림이 막혀 있어요. 브라우저 설정 → 사이트 설정에서 알림을 허용해 주세요.',
};

export function notifyWanted(uid) {
  try { return localStorage.getItem(prefKey(uid)) === 'on'; } catch { return false; }
}
function setWanted(uid, on) {
  try { localStorage.setItem(prefKey(uid), on ? 'on' : 'off'); } catch { /* ignore */ }
}
export const notifyOn = (uid) => notifyState() === 'ok' && Notification.permission === 'granted' && notifyWanted(uid);

let reg;
export function registerWorker() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return Promise.resolve(null);
  if (!reg) {
    reg = navigator.serviceWorker.register(url('/sw.js'), { scope: url('/') })
      .then(() => navigator.serviceWorker.ready)
      .catch(() => null);
  }
  return reg;
}

function keyBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/* turn on: ask permission, start the service worker, and (with a server) subscribe to pushes */
export async function turnOn(uid) {
  const state = notifyState();
  if (state !== 'ok') return state;
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return perm === 'denied' ? 'blocked' : 'dismissed';
  setWanted(uid, true);
  const r = await registerWorker();
  if (r && PUSH_KEY && 'PushManager' in window) {
    try {
      const sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUSH_KEY) });
      // A server would store this per person, then send pushes to it.
      localStorage.setItem(`oc-push-sub:${uid}`, JSON.stringify(sub));
    } catch { /* push not available; background notifications still work */ }
  }
  return 'on';
}

export function turnOff(uid) { setWanted(uid, false); }

export async function showNotice({ title, body, tag, link }) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const options = { body, tag, renotify: !!tag, icon: url('/icons/icon-192.png'), badge: url('/icons/badge-72.png'), data: { url: link } };
  const r = await registerWorker();
  if (r) await r.showNotification(title, options);
  else new Notification(title, options); // eslint-disable-line no-new
}
