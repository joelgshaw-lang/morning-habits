// 💾 Family backup (4 Dec 2026, Joel: Judah deleted the app from the home screen and both farms were lost).
// On an iPad, a web app on the home screen keeps its saves inside itself: deleting the icon deletes everything.
// So a grown-up can save one file with EVERYTHING (jobs, coins, farms, town, fruit, Rock World, codes) to the Files app
// (iCloud Drive), and bring it back after a reinstall. Grown-ups → Settings → 🔄 App → Family backup.
//
// File: { app: 'morning-habits', v: 1, savedAt, version, kv: { key: value }, days: [records], ls: { key: string } }

import { kvEntries, dayAll, replaceAll } from './db.js';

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
  try {
    for (const [key, val] of Object.entries(data.ls || {})) if (!SKIP_LS.has(key)) localStorage.setItem(key, val);
  } catch {}
}
