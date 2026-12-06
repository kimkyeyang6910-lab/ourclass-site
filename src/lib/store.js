import { useEffect, useState } from 'react';

/*
 * Small saved store for the sample class space.
 * Everything lives in this browser (IndexedDB), so chats, files and posts stay after reloading.
 * Other tabs of the same browser are told about changes right away, so two people signed in
 * with different sample accounts in two tabs can talk to each other.
 */

const DB_NAME = 'ourclass-demo';
const STORES = ['messages', 'posts', 'files', 'meta'];
let dbPromise;

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        STORES.forEach((s) => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' }); });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

const wrap = (req) => new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });

async function run(stores, mode, fn) {
  const db = await openDb();
  const t = db.transaction(stores, mode);
  const done = new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
  const result = await fn(t);
  await done;
  return result;
}

/* change notices: this tab + other tabs */
const local = new EventTarget();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ourclass-demo') : null;
if (channel) channel.onmessage = (e) => local.dispatchEvent(new CustomEvent('change', { detail: e.data }));
function notify(store) {
  local.dispatchEvent(new CustomEvent('change', { detail: store }));
  channel?.postMessage(store);
}

export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export const getAll = (store) => run(store, 'readonly', (t) => wrap(t.objectStore(store).getAll()));
export const getOne = (store, id) => run(store, 'readonly', (t) => wrap(t.objectStore(store).get(id)));

export async function putOne(store, rec) {
  await run(store, 'readwrite', (t) => wrap(t.objectStore(store).put(rec)));
  notify(store);
}

export async function deleteOne(store, id) {
  await run(store, 'readwrite', (t) => wrap(t.objectStore(store).delete(id)));
  notify(store);
}

/* read, change and save one record in a single step */
export async function updateOne(store, id, change) {
  await run(store, 'readwrite', async (t) => {
    const s = t.objectStore(store);
    const cur = await wrap(s.get(id));
    if (cur) await wrap(s.put(change(cur)));
  });
  notify(store);
}

/* put the sample records in once; if someone deletes them later they stay deleted */
export async function seedOnce(store, records) {
  const added = await run([store, 'meta'], 'readwrite', async (t) => {
    const meta = t.objectStore('meta');
    const key = `seed:${store}:v1`;
    if (await wrap(meta.get(key))) return false;
    const s = t.objectStore(store);
    for (const r of records) await wrap(s.put(r));
    await wrap(meta.put({ id: key, at: Date.now() }));
    return true;
  });
  if (added) notify(store);
}

/* files */
export const MAX_FILE = 20 * 1024 * 1024;

export async function saveFile(file) {
  const id = newId();
  await run('files', 'readwrite', (t) => wrap(t.objectStore('files').put({ id, name: file.name, type: file.type, size: file.size, blob: file })));
  return { id, name: file.name, type: file.type || '', size: file.size };
}

export async function deleteFiles(list = []) {
  if (!list.length) return;
  await run('files', 'readwrite', async (t) => {
    const s = t.objectStore('files');
    for (const f of list) await wrap(s.delete(f.id));
  });
}

/* live list of a store */
export function useStore(store) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () => getAll(store)
      .then((v) => { if (alive) { setItems(v); setReady(true); } })
      .catch(() => { if (alive) setReady(true); });
    load();
    const on = (e) => { if (e.detail === store) load(); };
    local.addEventListener('change', on);
    return () => { alive = false; local.removeEventListener('change', on); };
  }, [store]);
  return [items, ready];
}

/* object address for a saved file, freed when no longer shown */
export function useFileUrl(id) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let alive = true;
    let made = null;
    getOne('files', id).then((rec) => {
      if (!alive || !rec) return;
      made = URL.createObjectURL(rec.blob);
      setUrl(made);
    }).catch(() => {});
    return () => { alive = false; if (made) URL.revokeObjectURL(made); };
  }, [id]);
  return url;
}

export function formatSize(n) {
  if (n < 1024) return `${n}B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)}KB`;
  return `${(n / 1024 / 1024).toFixed(1)}MB`;
}
