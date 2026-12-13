// Dépôt de Claude : ce que Claude prépare pour Ethan (ex. la pub STD35 du jour + sa description).
// Claude pousse dans le repo PRIVÉ de données (focus-data) :
//   depot/index.json  → { "items": [ { id, date, title, caption, video, createdAt } ] }  (le plus récent en premier)
//   depot/<id>.mp4    → la vidéo
// L'app lit seulement : elle n'écrit jamais dans depot/ (comme pour data.json, chacun son fichier, donc pas de conflit).
import { useSyncExternalStore } from 'react';
import { getConfig, type GhConfig } from './sync';

export interface DepotItem {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  caption: string; // description prête à copier-coller
  video?: string; // chemin dans le repo, ex. depot/2026-12-14-resto.mp4
  link?: string;
  createdAt?: number;
}

const KEY = 'focus.depot';
let items: DepotItem[] = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
})();
let lastSha = '';
const listeners = new Set<() => void>();

export function useDepot() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => items
  );
}

const api = (c: GhConfig, path: string, accept = 'application/vnd.github+json') =>
  fetch(`https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path}?ref=${encodeURIComponent(c.branch)}`, {
    cache: 'no-store',
    headers: { Authorization: `Bearer ${c.token}`, Accept: accept, 'X-GitHub-Api-Version': '2022-11-28' }
  });

const s = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Relit depot/index.json (appelé à chaque synchro). Silencieux : pas de dépôt = rien à afficher. */
export async function readDepot(c: GhConfig) {
  try {
    const res = await api(c, 'depot/index.json');
    if (res.status === 404) {
      if (items.length) set([]);
      return;
    }
    if (!res.ok) return;
    const j = await res.json();
    if (j.sha === lastSha) return;
    lastSha = j.sha;
    const bin = atob(String(j.content).replace(/\n/g, ''));
    const raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0))));
    const list: unknown[] = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : [];
    const next: DepotItem[] = [];
    for (const x of list.slice(0, 60)) {
      if (!x || typeof x !== 'object') continue;
      const o = x as Record<string, unknown>;
      const id = s(o.id, 120);
      const title = s(o.title, 200);
      if (!id || !title) continue;
      const it: DepotItem = { id, title, date: s(o.date, 10), caption: s(o.caption, 4000) };
      const video = s(o.video, 300);
      if (/^depot\/[^/]+\.(mp4|mov|webm)$/i.test(video)) it.video = video;
      const link = s(o.link, 500);
      if (/^https?:\/\/\S+$/.test(link)) it.link = link;
      if (typeof o.createdAt === 'number') it.createdAt = o.createdAt;
      next.push(it);
    }
    next.sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
    set(next);
  } catch {
    // hors ligne : on garde la dernière liste connue
  }
}

function set(next: DepotItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  listeners.forEach((l) => l());
}

/** Télécharge la vidéo (repo privé → il faut le token) et la garde en mémoire le temps de la session. */
const blobs = new Map<string, Promise<Blob>>();
export function loadVideo(path: string): Promise<Blob> {
  const c = getConfig();
  if (!c) return Promise.reject(new Error('Synchro GitHub non connectée'));
  let p = blobs.get(path);
  if (!p) {
    p = api(c, path, 'application/vnd.github.raw').then(async (res) => {
      if (!res.ok) throw new Error(`GitHub ${res.status}`);
      const b = await res.blob();
      return b.type.startsWith('video/') ? b : new Blob([b], { type: 'video/mp4' });
    });
    p.catch(() => blobs.delete(path));
    blobs.set(path, p);
  }
  return p;
}
