// 💾 Family backup (4 Dec 2026, Joel: Judah deleted the app from the home screen and both farms were lost).
// On an iPad, a web app on the home screen keeps its saves inside itself: deleting the icon deletes everything.
// So a grown-up can save one file with EVERYTHING (jobs, coins, farms, town, fruit, Rock World, codes) to the Files app
// (iCloud Drive), and bring it back after a reinstall. Grown-ups → Settings → 🔄 App → Family backup.
//
// File: { app: 'morning-habits', v: 1, savedAt, version, kv: { key: value }, days: [records], ls: { key: string } }

import { kvEntries, dayAll, replaceAll } from './db.js';
import { ONLINE_BACKUP as OB } from './config.js';

const APP = 'morning-habits';
const LAST_KEY = 'backup.last';     // when this iPad last saved a backup file (ISO time)
const SKIP_LS = new Set(['dev.mode', 'dev.timeOffsetMs', 'dev.fastTimers']);   // test switches stay on this iPad only

export function lastBackup() { try { return localStorage.getItem(LAST_KEY) || ''; } catch { return ''; } }

export async function collect(version = '') {
  const ls = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && !SKIP_LS.has(key)) ls[key] = localStorage.getItem(key);
    }
  } catch {}
  return { app: APP, v: 1, savedAt: new Date().toISOString(), version, kv: await kvEntries(), days: await dayAll(), ls };
}

const pad = (n) => String(n).padStart(2, '0');
const stamp = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Opens the share sheet (Save to Files, Mail, Messages…) with the backup file, or downloads it. */
export async function saveBackupFile(version) {
  const data = await collect(version);
  const name = `family-app-backup-${stamp()}.json`;
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  let shared = false;
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); shared = true; } catch (e) { if (e?.name === 'AbortError') return false; }
  }
  if (!shared) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  try { localStorage.setItem(LAST_KEY, data.savedAt); } catch {}
  return true;
}

/** Reads a backup file and says what is in it (for the "are you sure?" question). Throws if it isn't one. */
export async function readBackupFile(file) {
  const data = JSON.parse(await file.text());
  if (data?.app !== APP || !data.kv || !Array.isArray(data.days)) throw new Error('not a family app backup');
  const kids = data.kv.settings?.kids || [];
  const farms = data.kv.farms || {};
  const lines = kids.map((k) => `${k.name}: ${(farms[k.id]?.animals || []).length} animals`);
  return { data, when: new Date(data.savedAt), lines };
}

/** Replaces everything on this iPad with the backup, then the caller reloads the app. */
export async function restoreBackup(data) {
  await replaceAll(data.kv, data.days);
  try { localStorage.removeItem('backup.fresh'); localStorage.removeItem('backup.onlineHash'); } catch {}
  try {
    for (const [key, val] of Object.entries(data.ls || {})) if (!SKIP_LS.has(key)) localStorage.setItem(key, val);
  } catch {}
}

// ---------- ☁️ Online backup (4 Dec 2026) ----------
// Every 10 minutes (and when the app goes to the background) the app saves everything online if anything changed.
// A NEW install (nothing saved on this iPad yet) does not save online until a grown-up brings back a save or taps
// "Start fresh", so an empty new app can never become the newest save. Bringing back: Grown-ups → Settings → App →
// "Bring back from online" → the 8-number restore code → pick a save (newest first, with each child's animals).

const FRESH_KEY = 'backup.fresh';        // set on a new install: online saving waits
const ONLINE_KEY = 'backup.online';      // when this iPad last saved online
const HASH_KEY = 'backup.onlineHash';    // what was last saved (so unchanged data isn't sent again)
const DEVICE_KEY = 'backup.device';
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
SKIP_LS.add(FRESH_KEY); SKIP_LS.add(HASH_KEY); SKIP_LS.add(DEVICE_KEY); SKIP_LS.add(ONLINE_KEY);

export const lastOnline = () => ls.get(ONLINE_KEY) || '';
export const onlineWaiting = () => !!ls.get(FRESH_KEY);
export function markFresh() { ls.set(FRESH_KEY, new Date().toISOString()); }
export function startFresh() { ls.set(FRESH_KEY, null); }
function device() {
  let d = ls.get(DEVICE_KEY);
  if (!d) { d = `${/iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document ? 'iPad' : /iPhone/.test(navigator.userAgent) ? 'iPhone' : 'Computer'}-${Math.random().toString(36).slice(2, 6)}`; ls.set(DEVICE_KEY, d); }
  return d;
}
function hashOf(text) { let h = 5381; for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0; return `${text.length}:${h.toString(36)}`; }
function summaryOf(data) {
  const farms = data.kv.farms || {};
  return { version: data.version, kids: (data.kv.settings?.kids || []).map((k) => ({ name: k.name, animals: (farms[k.id]?.animals || []).length })), days: data.days.length };
}
async function rpc(fn, body) {
  const res = await fetch(OB.url + fn, { method: 'POST', headers: { apikey: OB.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => null);
  if (!res.ok) throw new Error(out?.message || `HTTP ${res.status}`);
  return out;
}

/** Saves online if something changed (or force). Returns true if saved. Never throws. */
export async function saveOnline(version = '', force = false) {
  if (onlineWaiting()) {
    // A new install that nobody brought a save back to within 3 days has clearly started fresh.
    if (Date.now() - new Date(ls.get(FRESH_KEY)).getTime() > 3 * 86400000) startFresh(); else return false;
  }
  try {
    const data = await collect(version), text = JSON.stringify(data), h = hashOf(JSON.stringify({ kv: data.kv, days: data.days, ls: data.ls }));
    if (!force && h === ls.get(HASH_KEY)) return false;
    const t = await rpc('fam_save', { p_family: OB.family, p_device: device(), p_summary: summaryOf(data), p_data: JSON.parse(text) });
    ls.set(HASH_KEY, h); ls.set(ONLINE_KEY, typeof t === 'string' ? t : new Date().toISOString());
    return true;
  } catch (e) { return /too soon/.test(e?.message || ''); }   // saved less than a minute ago: that counts (the next one goes later)
}

let started = false;
export function startAutoSave(versionFn) {
  if (started) return;
  started = true;
  const go = () => saveOnline(versionFn());
  setTimeout(go, 20000);
  setInterval(go, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) go(); });
}

/** Checks the restore code and lists the online saves (newest first). null = wrong code. Throws 'locked' after 5 wrong tries. */
export async function listOnline(code) {
  const out = await rpc('fam_list', { p_family: OB.family, p_code: code });
  return out?.ok ? out.saves : null;
}
export async function getOnline(code, id) {
  const out = await rpc('fam_get', { p_family: OB.family, p_code: code, p_id: id });
  if (!out?.ok || !out.data || out.data.app !== APP) throw new Error('not found');
  return out.data;
}
