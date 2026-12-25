// Dibuat otomatis oleh alat/buat-sw.mjs, jangan diubah langsung.
const DAFTAR = __DAFTAR__, INTI = __INTI__, KOTAK = 'ma-cherie-gym';
const kunci = p => new URL(p + '?v=' + DAFTAR[p], registration.scope).href;
async function ambil(c, p) { const k = kunci(p); if (await c.match(k)) return; const r = await fetch(new URL(p, registration.scope), { cache: 'no-cache' }); if (!r.ok) throw Error(p + ' ' + r.status); await c.put(k, r); }
self.addEventListener('install', e => e.waitUntil(caches.open(KOTAK).then(c => Promise.all(INTI.map(p => ambil(c, p))))));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(KOTAK), ada = new Set(Object.keys(DAFTAR).map(kunci)); for (const r of await c.keys()) if (!ada.has(r.url)) await c.delete(r); await self.clients.claim(); })()));
async function lengkapi() { // sisanya (model, gambar, suara) diunduh pelan-pelan; yang sudah ada dilewati
  const c = await caches.open(KOTAK), L = Object.keys(DAFTAR), Q = []; for (const p of L) if (!(await c.match(kunci(p)))) Q.push(p); let ada = L.length - Q.length, gagal = 0;
  const kabar = async s => { for (const k of await self.clients.matchAll()) k.postMessage({ ada, semua: L.length, gagal: s && gagal }); }; await kabar();
  await Promise.all([0, 1, 2].map(async () => { for (let p; (p = Q.shift());) { try { await ambil(c, p); ada++; } catch { gagal++; } await kabar(); } })); await kabar(1);
}
self.addEventListener('message', e => { if (e.data === 'pakai') self.skipWaiting(); if (e.data === 'lengkapi') e.waitUntil(lengkapi()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope) || u.href.startsWith(registration.scope + 'bras-de-fer/')) return; // bras-de-fer punya service worker sendiri
  const p = e.request.mode === 'navigate' ? 'index.html' : decodeURIComponent(u.pathname.slice(new URL(registration.scope).pathname.length)); if (!DAFTAR[p]) return;
  e.respondWith((async () => { const c = await caches.open(KOTAK), a = await c.match(kunci(p)); if (a) return a; const r = await fetch(e.request); if (r.ok && r.status === 200) c.put(kunci(p), r.clone()).catch(() => {}); return r; })());
});
