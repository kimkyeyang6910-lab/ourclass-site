/*
 * People who can sign in to the class space.
 * Until a teacher uploads a member list, the made-up sample accounts below are used.
 */

export const ROLES = [
  { key: 'teacher', label: '선생님' },
  { key: 'parents', label: '학부모' },
  { key: 'student', label: '학생' },
];
export const ROLE_LABEL = { teacher: '선생님', parents: '학부모', student: '학생' };

export const SAMPLE_ACCOUNTS = [
  { id: 'teacher1', name: '김민지', role: 'teacher' },
  { id: 'teacher2', name: '오현우', role: 'teacher' },
  { id: 'parent1', name: '이서윤', role: 'parents' },
  { id: 'parent2', name: '정하준', role: 'parents' },
  { id: 'student1', name: '박도윤', role: 'student' },
  { id: 'student2', name: '최지아', role: 'student' },
];

export const CLASS_SIZE = 24;

let current = SAMPLE_ACCOUNTS;
export const getAccounts = () => current;
export function setAccounts(list) { current = list && list.length ? list : SAMPLE_ACCOUNTS; }

export const findAccount = (id) => current.find((a) => a.id === id);
export const displayName = (a) => (a ? `${a.name} ${ROLE_LABEL[a.role]}` : '알 수 없음');

const KEY = 'oc-user';

/* kept per tab, so each tab can be signed in as a different person */
export function getSessionUser() {
  try {
    const a = findAccount(sessionStorage.getItem(KEY));
    if (a) return a;
  } catch { /* storage may be off */ }
  return null;
}
export function setSessionUser(id) {
  try { sessionStorage.setItem(KEY, id); } catch { /* ignore */ }
}
export function clearSessionUser() {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
}
