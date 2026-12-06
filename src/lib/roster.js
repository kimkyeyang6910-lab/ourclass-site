import { useMemo } from 'react';
import { useStore, putOne, deleteOne } from './store.js';
import { SAMPLE_ACCOUNTS, setAccounts } from './accounts.js';

/*
 * The member list a teacher uploads (Excel .xlsx or CSV).
 * Columns: 이름, 구분(선생님/학부모/학생), 아이디(비워 두면 자동으로 만들어요).
 */

const ROSTER_ID = 'roster';

/* live member list; also makes it the list used for sign-in checks */
export function useRoster() {
  const [meta, ready] = useStore('meta');
  return useMemo(() => {
    const rec = meta.find((m) => m.id === ROSTER_ID);
    const people = rec?.people?.length ? rec.people : SAMPLE_ACCOUNTS;
    setAccounts(people);
    return { people, custom: !!rec?.people?.length, updatedAt: rec?.at || null, ready };
  }, [meta, ready]);
}

export const saveRoster = (people, by) => putOne('meta', { id: ROSTER_ID, people, by, at: Date.now() });
export const resetRoster = () => deleteOne('meta', ROSTER_ID);

/* ---- reading files ---- */

const ROLE_WORDS = {
  teacher: ['선생님', '교사', '담임', '교직원', '선생', 'teacher', 't'],
  parents: ['학부모', '보호자', '부모', '어머니', '아버지', '엄마', '아빠', 'parent', 'parents', 'p'],
  student: ['학생', '아이', '자녀', 'student', 's'],
};
const HEADER_WORDS = {
  name: ['이름', '성명', '성함', 'name'],
  role: ['구분', '역할', '신분', '종류', 'role', 'type'],
  id: ['아이디', 'id', '로그인아이디', '로그인id', 'userid', 'username'],
};
const norm = (v) => String(v ?? '').trim();
const key = (v) => norm(v).toLowerCase().replace(/\s+/g, '');

function roleOf(v) {
  const k = key(v);
  return Object.keys(ROLE_WORDS).find((r) => ROLE_WORDS[r].includes(k)) || null;
}

function decodeText(buf) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder('euc-kr').decode(buf); // CSV saved by Korean Excel
  }
}

function parseCsv(text) {
  const src = text.replace(/^﻿/, '');
  const sep = (src.split(/\r?\n/)[0].match(/\t/g) || []).length > (src.split(/\r?\n/)[0].match(/,/g) || []).length ? '\t' : ',';
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export async function readRows(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.xlsx')) {
    const { readSheet } = await import('read-excel-file/browser');
    return readSheet(file);
  }
  if (name.endsWith('.csv') || name.endsWith('.txt') || name.endsWith('.tsv')) {
    return parseCsv(decodeText(await file.arrayBuffer()));
  }
  if (name.endsWith('.xls')) throw new Error('예전 엑셀 형식(.xls)은 읽을 수 없어요. 엑셀에서 "다른 이름으로 저장"으로 .xlsx나 CSV로 저장해 주세요.');
  throw new Error('엑셀(.xlsx)이나 CSV 파일만 올릴 수 있어요.');
}

/* rows → people, with plain-language problems per row */
export function rowsToPeople(rows) {
  const clean = rows.map((r) => (r || []).map(norm)).filter((r) => r.some(Boolean));
  if (!clean.length) return { people: [], problems: ['파일에 내용이 없어요.'] };

  // find columns from a header row, or assume 이름, 구분, 아이디
  let cols = { name: 0, role: 1, id: 2 };
  let start = 0;
  const head = clean[0].map(key);
  const found = {};
  Object.entries(HEADER_WORDS).forEach(([k, words]) => { const i = head.findIndex((h) => words.includes(h)); if (i >= 0) found[k] = i; });
  if (found.name !== undefined && found.role !== undefined) {
    cols = { name: found.name, role: found.role, id: found.id ?? -1 };
    start = 1;
  }

  const problems = [];
  const people = [];
  const taken = new Set();
  const pending = [];
  clean.slice(start).forEach((r, i) => {
    const line = i + start + 1;
    const name = r[cols.name] || '';
    const role = roleOf(r[cols.role]);
    const id = cols.id >= 0 ? key(r[cols.id]) : '';
    if (!name) { problems.push(`${line}번째 줄: 이름이 비어 있어서 뺐어요.`); return; }
    if (!role) { problems.push(`${line}번째 줄(${name}): 구분 "${r[cols.role] || ''}"을 알 수 없어서 뺐어요. 선생님/학부모/학생 중 하나로 적어 주세요.`); return; }
    if (id && !/^[a-z0-9._@-]{2,40}$/.test(id)) { problems.push(`${line}번째 줄(${name}): 아이디는 영어 소문자·숫자·._-@만 2~40자로 적어 주세요.`); return; }
    if (id && taken.has(id)) { problems.push(`${line}번째 줄(${name}): 아이디 "${id}"가 이미 있어서 뺐어요.`); return; }
    if (id) taken.add(id);
    const p = { id, name, role };
    people.push(p);
    if (!id) pending.push(p);
  });

  // make IDs for people without one: t01, p01, s01 …
  const prefix = { teacher: 't', parents: 'p', student: 's' };
  const next = { teacher: 1, parents: 1, student: 1 };
  pending.forEach((p) => {
    let id;
    do { id = `${prefix[p.role]}${String(next[p.role]++).padStart(2, '0')}`; } while (taken.has(id));
    taken.add(id);
    p.id = id;
  });
  if (pending.length) problems.push(`아이디가 없는 ${pending.length}명에게 아이디를 자동으로 만들어 줬어요.`);

  return { people, problems };
}

export function templateCsv() {
  const lines = ['이름,구분,아이디', '김민지,선생님,teacher1', '이서윤,학부모,parent1', '박도윤,학생,student1', '최지아,학생,'];
  return new Blob([`﻿${lines.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' });
}

export function peopleCsv(people) {
  const esc = (v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const label = { teacher: '선생님', parents: '학부모', student: '학생' };
  const lines = ['이름,구분,아이디', ...people.map((p) => [p.name, label[p.role], p.id].map(esc).join(','))];
  return new Blob([`﻿${lines.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' });
}
