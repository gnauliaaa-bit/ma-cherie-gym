{
const $ = s => document.querySelector(s), app = $('#app'), sheet = $('#sheet');
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const p2 = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, today = () => iso(new Date());
const tgl = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dow = d => (d.getDay() + 6) % 7, clone = o => JSON.parse(JSON.stringify(o));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) && n >= 0 ? Math.min(n, 999) : null; };
const f = n => n == null ? '' : String(Math.round(n * 100) / 100).replace('.', ',');
const lama = s => s >= 60 && s % 60 === 0 ? s / 60 + ' menit' : s + ' detik';
const satuan = x => x.u === 'mnt' ? 'menit' : x.u === 'dtk' ? 'detik' : 'rep';
const IC = { tukar: 'M4 8h15l-4-4M20 16H5l4 4',
  hari: 'M3 12h2M19 12h2M5 7v10M8 5v14M16 5v14M19 7v10M8 12h8', jadwal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3M8 17h6',
  alat: 'M5 21V3h14v4M12 3v6M9 9h6M16 11h5v10h-5zM16 14h5M16 17h5', progres: 'M4 20V4M4 20h16M8 15l4-5 3 3 5-7',
  cek: 'M5 12.5l5 5L20 7', auto: 'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18', light: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5', dark: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z', api: 'M12 21c4 0 6-3 6-6 0-4-3-5-4-9-3 2-3 5-3 6-1-1-1-2-1-3-2 2-4 4-4 6 0 3 2 6 6 6z', awas: 'M12 3l10 18H2zM12 10v5M12 18v.5', menu: 'M4 8h16M4 16h16M9 5.500v5M15 13.500v5', cari: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', kiri: 'M15 5l-7 7 7 7', kanan: 'M9 5l7 7-7 7', bawah: 'M6 9l6 6 6-6', suara: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11', bisu: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

/* ---------- data: disimpan di akun lewat db, dengan salinan di HP untuk saat sinyal hilang ---------- */
const KEY = 'mc-gym1', putarW = (w, d) => w.map((_, i) => w[(i - d + 7) % 7]), d0 = p => p?.mulai ? dow(tgl(p.mulai)) : 0,
  awal = (n, mulai) => ({ u: 0, preset: n, week: putarW(PROGRAM[n].week, mulai ? dow(tgl(mulai)) : 0), w: clone(PROGRAM[n].w), ...(mulai ? { mulai } : {}) }), pola = p => putarW(p.week, -d0(p)); // pola: urutan hari dihitung dari hari pertama
// rencana yang masih persis sama dengan susunan lama diganti susunan baru; yang sudah diubah dibiarkan
const segarkan = p => { const wk = p.week.map(w => w || '').join(); return LAMA.some(([n, w, isi]) => String(p.preset) === n && wk === w && Object.keys(p.w).length === Object.keys(isi).length && Object.entries(isi).every(([k, v]) => { const ids = v.split(' '), e = p.w[k]?.ex; return e?.length === ids.length && e.every(([id, s, lo, hi], i) => id === ids[i] && +s === X[id].s && +lo === X[id].lo && +hi === X[id].hi); })) ? { ...awal(p.preset, p.mulai), u: p.u } : p; };
let S = { uid: null, plan: awal('k'), sesi: {}, kotor: {}, pick: null, te: 0, tl: 90, tn: '' };
const okPlan = p => p && (!p.mulai || /^\d{4}-\d\d-\d\d$/.test(p.mulai)) && Array.isArray(p.week) && p.week.length === 7 && p.w && typeof p.w === 'object' && Object.values(p.w).every(w => Array.isArray(w.ex));
const okSesi = s => s && /^\d{4}-\d\d-\d\d$/.test(s.d) && Array.isArray(s.ex) && s.ex.every(e => e && X[e.id] && Array.isArray(e.s) && e.s.every(q => q && typeof q === 'object'));
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') { S = { ...S, ...o }; S.plan = okPlan(S.plan) && S.plan.u ? segarkan(S.plan) : awal('k'); S.sesi = Object.fromEntries(Object.entries(S.sesi || {}).filter(([, s]) => okSesi(s))); S.kotor ||= {}; } } catch {}
const asli = p => { const Q = PROGRAM[p.preset], k = Q && Object.keys(Q.w); return !!Q && pola(p).map(w => w || '').join() === Q.week.map(w => w || '').join() && Object.keys(p.w).length === k.length && k.every(i => p.w[i]?.n === Q.w[i].n && JSON.stringify(p.w[i].ex) === JSON.stringify(Q.w[i].ex)); };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let db = null, siap = false, sibuk = false, ft = 0, status = '', V = { ed: null };
const setStatus = s => { status = s; $('#sync').textContent = /^Belum/.test(s) ? s : ''; const n = $('#stt'); if (n) n.textContent = s; };
const get = k => k === 'plan' ? S.plan : S.sesi[k];
const ref = k => db.doc(`data/users/${S.uid}/${k === 'plan' ? 'main' : 'main/sesi/' + k}`);
function simpan(k) { get(k).u = Date.now(); S.kotor[k] = 1; persist(); clearTimeout(ft); ft = setTimeout(kirim, 700); if (siap) setStatus('Menyimpan…'); }
async function kirim() {
  if (!siap || sibuk) return; sibuk = true;
  try {
    for (let k; (k = Object.keys(S.kotor)[0]);) { const o = get(k); if (!o) { delete S.kotor[k]; continue; } const u = o.u; await ref(k).set(clone(o)); if (get(k)?.u === u) delete S.kotor[k]; persist(); }
    setStatus('Tersimpan');
  } catch (e) { const mati = /^(invalid_argument|quota_exceeded|revoked|not_granted|capability_|transform_error)/.test(e?.code || ''); if (mati) siap = false; setStatus(mati ? 'Tersimpan di HP ini saja' : 'Belum terkirim, dicoba lagi'); }
  sibuk = false;
}
addEventListener('online', kirim); setInterval(() => Object.keys(S.kotor).length && kirim(), 30000);
function terima(k, o) { // ambil yang paling baru
  const l = get(k), lu = l?.u || 0;
  if ((o.u || 0) > lu || (!S.sync && l && o.u !== lu)) { if (k === 'plan') { if (okPlan(o)) S.plan = segarkan(clone(o)); } else if (okSesi(o)) S.sesi[k] = clone(o); delete S.kotor[k]; return true; }
  if (lu > (o.u || 0)) S.kotor[k] = 1;
  return false;
}
async function hubung() {
  const C = window.claude; if (!C?.use) return setStatus('Tersimpan di HP ini saja');
  const [d, us] = await Promise.all([C.use('db'), C.use('user')]).catch(() => []), id = d && us ? await us.id() : null;
  if (!id) return setStatus('Tersimpan di HP ini saja');
  if (S.uid && S.uid !== id) { S = { ...S, plan: awal('k'), sesi: {}, kotor: {}, pick: null, sync: 0 }; }
  S.uid = id; db = d; persist();
  let a = false, b = false;
  const t = setTimeout(() => setStatus('Belum tersambung, tersimpan di HP'), 10000);
  const cek = () => { if (a && b && !siap) { siap = true; S.sync = 1; persist(); clearTimeout(t); setStatus('Tersimpan'); kirim(); } };
  const mati = () => { clearTimeout(t); siap = false; setStatus('Tersimpan di HP ini saja'); };
  ref('plan').onSnapshot(s => {
    let ch = false; if (s.exists) ch = terima('plan', s.data()); else if (!s.metadata.fromCache && S.plan.u) S.kotor.plan = 1;
    if (!s.metadata.fromCache) { a = true; cek(); } if (ch) { persist(); segar(); }
  }, mati);
  db.collection(`data/users/${id}/main/sesi`).onSnapshot(q => {
    let ch = false; const ada = new Set();
    for (const s of q.docs) { ada.add(s.id); if (terima(s.id, s.data())) ch = true; }
    if (!q.metadata.fromCache) { if (!b) for (const k in S.sesi) if (!ada.has(k)) S.kotor[k] = 1; b = true; cek(); }
    if (ch) { persist(); segar(); }
  }, mati);
}
const segar = () => { if (sheet.open || /INPUT|SELECT/.test(document.activeElement?.tagName)) V.tunda = 1; else render(); };
document.addEventListener('focusout', () => setTimeout(() => { if (V.tunda && !sheet.open && !/INPUT|SELECT/.test(document.activeElement?.tagName)) { V.tunda = 0; render(); } }, 50));

/* ---------- sesi latihan ---------- */
// sesi yang dijadwalkan di sebuah tanggal; sebelum hari pertama belum ada jadwal
const jadwalDi = k => S.plan.mulai && k < S.plan.mulai ? null : S.plan.week[dow(tgl(k))] || null;
const geserT = (k, n) => { const d = tgl(k); d.setDate(d.getDate() + n); return iso(d); }, namaT = (k, pendek) => { const d = tgl(k); return pendek ? `${d.getDate()} ${BLN[d.getMonth()].slice(0, 3)}` : `${HARI[dow(d)]}, ${d.getDate()} ${BLN[d.getMonth()]}`; };
const mingguKe = () => S.plan.mulai && today() >= S.plan.mulai ? Math.floor(Math.round((tgl(today()) - tgl(S.plan.mulai)) / 864e5) / 7) + 1 : 0;
const semua = () => Object.values(S.sesi).filter(s => !s.x).sort((a, b) => b.d.localeCompare(a.d) || b.u - a.u);
const beres = e => e.s.length > 0 && e.s.every(s => s.ok), mulai = s => s.ex.some(e => e.s.some(q => q.ok));
function terakhir(id, kecuali) { for (const s of semua()) if (s.id !== kecuali) { const e = s.ex.find(e => e.id === id), k = e?.s.filter(q => q.ok); if (k?.length) return { d: s.d, s: k, hi: e.hi, penuh: k.length === e.s.length && !e.pot }; } }
function rekor(id) { let m = 0; for (const s of semua()) for (const e of s.ex) if (e.id === id) for (const q of e.s) if (q.ok) m = Math.max(m, X[id].nw ? q.r || 0 : q.kg || 0); return m; }
// latihan yang belum selesai tetap berjalan walau lewat tengah malam, selama masih dikerjakan dalam 2 jam terakhir
const hariL = () => { const k = new Date(); k.setDate(k.getDate() - 1); const s = semua().find(s => s.d === iso(k) && !s.done && mulai(s) && Date.now() - s.u < 72e5); return s ? s.d : today(); };
function hariIni() {
  const d = hariL(); if (S.pick?.d === d && S.plan.w[S.pick.w]) return S.pick.w;
  const s = semua().find(s => s.d === d && mulai(s)); return s ? s.w : jadwalDi(d);
}
function sesi(w, d = hariL()) {
  const id = d + '-' + w, ada = S.sesi[id], W = S.plan.w[w], p = W && JSON.stringify([W.n, W.ex]);
  if (ada && !ada.x && (ada.done || mulai(ada) || !W || !ada.p || ada.p === p)) return ada;
  if (!W) return null; const lama = !ada?.x && ada?.ex.find.bind(ada.ex);
  return { id, d, w, p, n: W.n, u: 0, done: 0, ex: W.ex.filter(e => X[e[0]]).map(([k, n, lo, hi]) => { const l = terakhir(k, id); return { id: k, lo, hi, s: Array.from({ length: Math.max(1, +n || 1) }, (_, i) => ({ kg: X[k].nw ? null : lama && lama(e => e.id === k)?.s[i]?.kg || ((l?.s[i] ?? l?.s.at(-1))?.kg ?? null), r: null, ok: 0 })) }; }) };
}
const kini = () => { const w = V.sw || hariIni(); return w && sesi(w); };
function ubah(fn) { const s = kini(); S.sesi[s.id] = s; fn(s); simpan(s.id); }
const menit = ex => Math.max(10, Math.round((8 + ex.reduce((a, e) => { const x = X[e.id]; return a + (x.u === 'mnt' ? e.lo : e.s.length * (40 + x.rest) / 60); }, 0)) / 5) * 5);
const volume = s => s.ex.reduce((a, e) => a + e.s.reduce((b, q) => b + (q.ok ? (q.kg || 0) * (q.r || 0) : 0), 0), 0);
const target = (x, e) => `${e.s.length} set × ${e.lo === e.hi ? e.lo : e.lo + '–' + e.hi} ${satuan(x)}`;
// beban yang sama digabung: "20 kg × 12, 12, 10"
const ringkas = (x, s) => { if (x.nw) return s.map(q => f(q.r)).join(', ') + ' ' + satuan(x); const K = []; for (const q of s) { const l = K.at(-1); l && l.kg === (q.kg || 0) ? l.r.push(f(q.r)) : K.push({ kg: q.kg || 0, r: [f(q.r)] }); } return K.map(k => (k.kg ? f(k.kg) + ' kg × ' : '') + k.r.join(', ')).join('; '); };

const CEK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC.cek}"/></svg>`;
const fig = x => `<img class="fig" src="gambar/${x.id}-b.webp" alt="" width="900" height="750" loading="lazy" decoding="async">`;
const TURUN = new Set(LATIHAN.filter(x => x.turun).map(x => x.id)), wadah = x => `<div class="fig3" data-x="${x.id}">${fig(x)}</div>`;
const isiSet = e => e.s.filter(q => q.ok).length / (e.s.length || 1);
const cur = s => { let i = V.op; if (i == null || !s.ex[i]) i = s.ex.findIndex(e => !beres(e)); return Math.max(0, i); };

// jenis satu sesi yang sudah tercatat, dan labelnya
const jenisS = s => jenis({ ex: s.ex.map(e => [e.id]) }), JNS = { kal: 'Kalistenik', gym: 'Gym' }, lencana = j => j ? `<span class="jns ${j}">${JNS[j]}</span>` : '';
const tuntasTk = (x, l, hi) => x.nw && l?.penuh && l.s.every(q => q.r >= hi) ? naikDari(x.id) : undefined;

// ---------- halaman awal ----------
function tujuan() { // latihan hari ini, atau yang berikutnya bila istirahat
  const d = new Date(), w = hariIni(); if (w && S.plan.w[w]?.ex.length) return { s: sesi(w), n: 0 };
  const a = S.plan.mulai > today() ? Math.round((tgl(S.plan.mulai) - tgl(today())) / 864e5) : 1; // hari pertama yang masih akan datang
  for (let n = a; n < a + 7; n++) { const T = geserT(today(), n), k = jadwalDi(T); if (S.plan.w[k]?.ex.length) return { w: S.plan.w[k], n, h: n < 7 ? HARI[dow(tgl(T))] : namaT(T), baru: T === S.plan.mulai }; } return {};
}
function vAwal() {
  const d = new Date(), t = tujuan(), s = t.s, jalan = s && mulai(s), sd = s ? s.ex.reduce((a, e) => a + e.s.filter(q => q.ok).length, 0) : 0, tot = s ? s.ex.reduce((a, e) => a + e.s.length, 0) : 0;
  const [j, k, b] = s?.done ? ['Latihan selesai', `${s.n} sudah dicatat. Sampai ketemu di latihan berikutnya.`, 'Lihat hasilnya'] : s ? [s.n, jalan ? `${sd} dari ${tot} set selesai` : `${s.ex.length} latihan, sekitar ${menit(s.ex)} menit`, jalan ? 'Lanjutkan latihan' : 'Mulai latihan'] : [t.baru ? 'Sebentar lagi mulai' : 'Hari istirahat', t.w ? `${t.baru ? 'Hari pertama' : 'Berikutnya'} ${t.n === 1 ? 'besok' : t.h}: ${t.w.n}` : 'Belum ada jadwal latihan', 'Buka aplikasi'];
  return `<section class="awal"><img class="foto" src="gambar/sampul.webp" alt="Hamster berkacamata hitam mengangkat barbel di gym" width="1024" height="1866" fetchpriority="high">
  <div class="wrap muka"><h1>Bras<br>de Fer</h1><div><p>${HARI[dow(d)]}, ${d.getDate()} ${BLN[d.getMonth()]}${s ? `. ${JNS[jenisS(s)] || ''}` : ''}</p><h2>${esc(j)}</h2><p>${esc(k)}</p><a class="btn masuk" href="#hari-ini">${b}</a>${window.MANDIRI?.sampul() || ''}</div></div></section>`;
}
// sambil sampul dilihat, model 3D disiapkan supaya halaman latihan langsung jadi
async function awal3() {
  main(false); A.el = null; const el = $('.foto'); let H = null; if (gerakOk()) try { H = await (await import('./sampul.js')).hidupkan(el); } catch (e) { console.error(e); }
  if (H) { const w = $('.awal'); w.hamster = H; w.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) H.sekali(); }); } setTimeout(siap3, 4200); // saat hamster sedang diam, supaya tidak tersendat
}
const kop = (j, sub = '', atas = '') => `<header class="kop wrap">${atas}<h1>${j}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
function vHari() {
  const d = new Date(), w = hariIni(), s = w && sesi(w), cap = `${HARI[dow(d)]}, ${d.getDate()} ${BLN[d.getMonth()]}`;
  if (!s || !s.ex.length) {
    const t = tujuan();
    return `<section class="tenang">${t.baru ? kop('Sebentar lagi mulai', `Hari pertamamu ${t.n === 1 ? 'besok' : t.h}, ${esc(t.w.n)}.`) : kop('Hari istirahat', `Otot pulih dan tumbuh saat istirahat.${t.w ? ` Berikutnya ${t.n === 1 ? 'besok' : t.h}, ${esc(t.w.n)}.` : ''}`)}<div class="pentas"><div class="fig3" id="anim" data-x="sepeda">${fig(X.sepeda)}</div></div>
    <div class="wrap aksi"><a class="btn" href="#sepeda">Sepeda santai 20 menit</a><button class="lnk" data-a="ganti">Latihan hari ini juga</button></div></section>`;
  }
  if (s.done) return `<section class="tenang">${kop('Latihan selesai', `${esc(s.n)}, ${cap}`)}<div class="wrap"><div class="stat"><div><b>${s.ex.filter(beres).length}<s>/${s.ex.length}</s></b><span>latihan</span></div><div><b>${s.ex.reduce((a, e) => a + e.s.filter(q => q.ok).length, 0)}</b><span>set</span></div>${volume(s) ? `<div><b>${Math.round(volume(s)).toLocaleString('id-ID')}</b><span>kg diangkat</span></div>` : `<div><b>${s.ex.reduce((a, e) => a + (X[e.id].u ? 0 : e.s.reduce((b, q) => b + (q.ok ? q.r || 0 : 0), 0)), 0)}</b><span>repetisi</span></div>`}</div>
  <ul class="ring">${s.ex.map(e => `<li><span>${X[e.id].n}</span><small>${beres(e) || e.s.some(q => q.ok) ? ringkas(X[e.id], e.s.filter(q => q.ok)) : 'dilewati'}</small></li>`).join('')}</ul></div>
  <div class="wrap aksi"><button class="btn" data-a="lagi">Lanjutkan latihan ini</button><button class="lnk" data-a="ganti">Kerjakan latihan lain</button></div></section>`;
  return `<section class="hari" id="story"><div class="wrap atas"><button class="judul" data-a="daftar">${esc(s.n)}${ic('bawah')}</button><div class="segs" id="segs"></div></div>
  <div class="pg" id="pg" tabindex="0" aria-label="Geser untuk pindah latihan">${s.ex.map((e, i) => { const x = X[e.id]; return `<article class="sl" data-i="${i}"><div class="wrap"><h1>${x.n}</h1><div class="tgt"><p>${target(x, e)}</p><button class="pil tkr" data-a="tukar" data-i="${i}" aria-label="Ganti ${x.n}" ${beres(e) ? 'hidden' : ''}>${ic('tukar')}Ganti</button></div></div><div class="pentas">${wadah(x)}</div></article>`; }).join('')}</div>
  <div class="wrap panel"><div class="tuas"><button class="bul" data-a="geser" data-n="-1" aria-label="Latihan sebelumnya">${ic('kiri')}</button><button class="bul" data-a="geser" data-n="1" aria-label="Latihan berikutnya">${ic('kanan')}</button></div><div class="sran"><p id="hint"></p><a class="pil" id="cara" href="#">Cara pakai</a></div><div class="slot" id="tslot"></div><div id="log"></div></div></section>`;
}
function segsH(s, i) { return s.ex.map((e, k) => `<button data-a="ke" data-i="${k}" ${k === i ? 'aria-current="true"' : ''} aria-label="${X[e.id].n}"><i><u style="width:${isiSet(e) * 100}%"></u></i></button>`).join(''); }
// satu set per tampilan: pilih set, atur beban dan repetisi, lalu tandai selesai
const setKini = e => { let j = V.sj; if (j == null || !e.s[j]) j = e.s.findIndex(q => !q.ok); return j < 0 ? e.s.length - 1 : j; };
// saran beban; selama istirahat berisi set yang baru dicatat supaya bisa dibatalkan
function hintR() {
  const s = kini(), H = $('#hint'); if (!s || !H) return; const i = cur(s), e = s.ex[i], x = X[e.id], l = terakhir(e.id, s.id), j = setKini(e), q = e.s[j];
  const tk = !e.asal && !mulai({ ex: [e] }) && tuntasTk(x, l, e.hi), naik = l?.penuh && !x.nw && l.s.every(q => q.r >= e.hi) && l.s.some(q => q.kg), puncak = l && !x.nw ? Math.max(...l.s.map(q => q.kg || 0)) : 0, b = q.ok ? j : S.te > Date.now() && e.s[j - 1]?.ok ? j - 1 : -1;
  H.innerHTML = b >= 0 ? `Set ${b + 1} dicatat. <button class="lnk" data-a="cek" data-i="${i}" data-j="${b}">Batalkan</button>` : !l ? `Awal: ${x.mulai}.` : tk && !s.ex.some(e => e.id === tk) ? `<b>Targetmu tercapai.</b> <button class="lnk" data-a="naiktk" data-i="${i}">Naik ke ${X[tk].n}</button>` : x.nw ? `Terakhir ${ringkas(x, l.s)}.` : naik ? `<b>Coba naik ke ${f(puncak + x.step)} kg</b>` : `Terakhir ${puncak ? f(puncak) + ' kg, ' : ''}${l.s.map(q => f(q.r)).join(', ')} rep`;
}
function logR() {
  const s = kini(), L = $('#log'); if (!s || !L) return; const i = cur(s), e = s.ex[i], x = X[e.id], j = setKini(e), q = e.s[j], tuntas = s.ex.every(beres), sat = x.u ? satuan(x) : 'repetisi';
  hintR(); $('#cara').href = '#' + x.id; const tk = $(`.sl[data-i="${i}"] .tkr`); if (tk) tk.hidden = beres(e);
  const kol = (k, v, ph, n, lb) => `<div class="kol"><div><button data-a="langkah" data-k="${k}" data-n="${-n}" aria-label="Kurangi ${lb}">−</button><label><input id="${k === 'kg' ? 'k' : 'r'}${i}-${j}" data-k="${k}" data-i="${i}" data-j="${j}" inputmode="${k === 'kg' ? 'decimal' : 'numeric'}" autocomplete="off" aria-label="${lb} set ${j + 1}" value="${f(num(v))}" placeholder="${ph}"><small>${lb}</small></label><button data-a="langkah" data-k="${k}" data-n="${n}" aria-label="Tambah ${lb}">+</button></div></div>`;
  L.innerHTML = `<div class="sets" role="group" aria-label="Pilih set"><span>Set</span>${e.s.map((q, k) => `<button data-a="pset" data-j="${k}" class="${q.ok ? 'ok' : ''}" aria-pressed="${k === j}" aria-label="Set ${k + 1}${q.ok ? ', selesai' : ''}">${q.ok ? CEK : k + 1}</button>`).join('')}<i></i><button class="mini" data-a="set-" data-i="${i}" ${e.s.length < 2 ? 'disabled' : ''} aria-label="Kurangi set">−</button><button class="mini" data-a="set+" data-i="${i}" ${e.s.length > 7 ? 'disabled' : ''} aria-label="Tambah set">+</button></div>
  <div class="kols">${x.nw ? '' : kol('kg', q.kg, '0', x.step || 2.5, 'kg')}${kol('r', q.r, e.hi, x.u === 'dtk' ? 5 : 1, sat)}</div>
  ${!q.ok && x.u === 'dtk' ? `<div class="thn"><button class="btn" data-a="tahan" id="tahan">Hitung ${f(num(q.r) ?? e.hi)} detik</button><button class="pil" data-a="cek" data-i="${i}" data-j="${j}">Catat saja</button></div>` : !q.ok ? `<button class="btn full" data-a="cek" data-i="${i}" data-j="${j}">Selesai set ${j + 1}</button>` : tuntas ? '<button class="btn full" data-a="selesai">Selesaikan latihan</button>' : '<button class="btn full" data-a="lanjut">Lanjut</button>'}`;
  $('#segs').innerHTML = segsH(s, i);
  document.querySelectorAll('.bul[data-a=geser]').forEach(b => b.disabled = +b.dataset.n < 0 ? !i : i === s.ex.length - 1);
}
function isiNilai(i, j, k, v) { // beban yang diubah ikut mengisi set berikutnya yang belum dikerjakan
  ubah(s => { const a = s.ex[i].s, l = a[j].kg; a[j][k] = v; if (k === 'kg') a.forEach((q, n) => { if (n > j && !q.ok && (q.kg == null || q.kg === l)) q.kg = v; }); });
}
function daftar() {
  const s = kini(), i = cur(s), sd = mulai(s);
  buka(esc(s.n), `<p class="mut">Sekitar ${menit(s.ex)} menit. ${jenisS(s) === 'gym' ? 'Pemanasan 5–10 menit di <a class="lnk" href="#treadmill">treadmill</a> atau <a class="lnk" href="#sepeda">sepeda</a>, lalu satu set ringan sebelum tiap alat.' : 'Pemanasan 5 menit: putar bahu dan pergelangan tangan, 20 detik <a class="lnk" href="#dead-hang">dead hang</a>, lalu satu set ringan dari gerakan pertama.'}</p>
  <div class="dft">${s.ex.map((e, k) => `<button class="opt" data-a="ke" data-i="${k}" ${k === i ? 'aria-current="true"' : ''}>${gbr(X[e.id])}<span>${X[e.id].n}<small>${beres(e) ? 'Selesai' : `${e.s.filter(q => q.ok).length} dari ${e.s.length} set`}</small></span></button>`).join('')}</div>
  <div class="aksi">${sd ? '<button class="btn full" data-a="selesai">Selesaikan latihan</button>' : ''}<button class="lnk" data-a="ganti">Ganti latihan hari ini</button></div>`);
}
/* ---------- ganti gerakan, untuk sesi ini saja ---------- */
// seberapa banyak otot utama a juga dilatih b
const mirip = (a, b) => { const p = AKTIF[a], q = AKTIF[b]; if (!p?.a.length || !q) return 0; const u = p.a.filter(m => q.a.includes(m)).length, v = p.a.filter(m => q.s.includes(m)).length; return (u + v * .4) / p.a.length + u / Math.max(1, q.a.length) * .3; };
const anak = id => tanggaDari(id)?.i.indexOf(id) ?? -1; // letaknya di tangga, 0 = paling mudah
function lembarTukar(i) {
  const s = kini(), e = s?.ex[i]; if (!e) return; const x = X[e.id], ada = new Set(s.ex.filter(q => !q.pot).map(q => q.id)), asal = e.asal, mnt = x.u === 'mnt';
  const T = tanggaDari(x.id)?.i || [], turun = T.slice(0, Math.max(0, anak(x.id))).reverse().find(q => !ada.has(q) && q !== asal), sulit = new Set(T.slice(anak(x.id) + 1)); // yang lebih sulit tidak ditawarkan sebagai pengganti
  const L = LATIHAN.filter(y => !ada.has(y.id) && y.id !== asal && y.id !== turun && (y.u === 'mnt') === mnt).map(y => [y, Math.round(mirip(x.id, y.id) * 10) / 10, x.alt.includes(y.id)]).sort((a, b) => b[1] - a[1] || b[2] - a[2] || anak(a[0].id) - anak(b[0].id));
  const dekat = L.filter(q => (q[1] >= .35 || q[2]) && !sulit.has(q[0].id)).slice(0, 5), lain = L.filter(q => !dekat.includes(q)), opsi = ([y]) => `<button class="opt" data-a="tukarke" data-i="${i}" data-x="${y.id}">${gbr(y)}<span>${y.n}<small>${y.ot}</small><small>${JNS[y.kal ? 'kal' : 'gym']}: ${y.al}</small></span></button>`;
  buka(`Ganti ${x.n}`, `<p class="mut">Hanya untuk hari ini, jadwalmu tetap.${e.s.some(q => q.ok) ? ' Set yang sudah selesai tetap tercatat.' : ''}</p>
  ${asal ? `<button class="opt" data-a="tukarke" data-i="${i}" data-x="${asal}">${gbr(X[asal])}<span>${X[asal].n}<small>Kembali ke gerakan semula</small></span></button>` : ''}
  ${turun ? `<p class="lbl" style="margin-top:22px">Lebih mudah</p>${opsi([X[turun]])}` : ''}
  ${dekat.length ? `<p class="lbl" style="margin-top:22px">${mnt || dekat[0][1] >= .35 ? 'Melatih otot yang mirip' : 'Yang paling mendekati'}</p>${dekat.map(opsi).join('')}` : ''}
  ${lain.length ? `<details class="lnl" ${dekat.length ? '' : 'open'}><summary>Gerakan lain</summary>${lain.map(opsi).join('')}</details>` : ''}`);
}
function tukarKe(i, id) {
  const s = kini(), e = s?.ex[i], x = X[id]; if (!e || !x || beres(e)) return sheet.close(); const lama = clone(s), tn = S.tn, op = V.op, asal = e.asal || e.id, r = S.plan.w[s.w]?.ex.find(q => q[0] === id), l = terakhir(id, s.id);
  const sudah = e.s.filter(q => q.ok), baru = Array.from({ length: e.s.length - sudah.length }, (_, n) => ({ kg: x.nw ? null : (l?.s[n] ?? l?.s.at(-1))?.kg ?? null, r: null, ok: 0 })); let k = i;
  ubah(s => {
    const j = s.ex.findIndex(q => q.id === id && q.pot), P = s.ex[j]; // sebagian setnya sudah dikerjakan sebelum diganti: sisanya disambung ke sana
    if (P) { const kg = P.s.at(-1)?.kg ?? null; P.s.push(...baru.map(q => ({ ...q, kg }))); delete P.pot; }
    const N = P ? [] : [{ id, lo: r ? +r[2] : x.lo, hi: r ? +r[3] : x.hi, s: baru, ...(id !== asal ? { asal } : {}) }];
    s.ex.splice(i, 1, ...(sudah.length ? [{ ...e, s: sudah, pot: 1 }] : []), ...N); k = P ? s.ex.indexOf(P) : i + (sudah.length ? 1 : 0);
  });
  if (S.te > Date.now() && S.tn.endsWith(X[e.id].n)) { S.tn = 'Berikutnya ' + x.n; persist(); }
  if (V.th) { V.th = null; clearInterval(tht); } clearTimeout(ut); Suara.henti(); V.op = k; V.sj = null; V.disapa = null; sheet.close(); render();
  toast(`Diganti ke ${x.n}.`, () => { S.sesi[s.id] = lama; S.tn = tn; V.disapa = null; simpan(s.id); });
}
/* ---------- pelatih suara ---------- */
const uSet = (e, j) => e.s.length < 6 ? `umum:set-${j + 1}-${e.s.length}` : `umum:set-${j + 1}`, uTarget = e => `umum:${{ dtk: 'dtk', mnt: 'mnt' }[X[e.id].u] || 'rep'}-${e.hi}`, uPuji = () => 'umum:puji-' + Math.floor(Math.random() * 5);
const langkahU = x => x.gerak.map((_, i) => `${x.id}:g${i}`);
let ut = 0;
function sapa() { // dibacakan saat sebuah gerakan dibuka: namanya, caranya bila belum pernah, lalu set dan targetnya
  clearTimeout(ut); const s = kini(); if (!s || !$('#story')) return; const i = cur(s), e = s.ex[i], x = X[e.id], j = setKini(e), id = s.id + i; Suara.siapkan('umum', e.id, s.ex[i + 1]?.id);
  if (sheet.open || V.disapa === id || !Suara.nyala || S.te > Date.now() || e.s[j].ok) return;
  ut = setTimeout(() => { if (!$('#story') || cur(kini()) !== i || !Suara.konteks) return; V.disapa = id; const l = terakhir(e.id, s.id), awal = !mulai(s) && S.sp !== s.d; if (awal) { S.sp = s.d; persist(); }
    const naik = l?.penuh && !x.nw && l.s.every(q => q.r >= e.hi) && l.s.some(q => q.kg), tk = !e.asal && tuntasTk(x, l, e.hi);
    Suara.bilang([awal && (jenisS(s) === 'gym' ? 'umum:buka' : 'umum:buka-kal'), e.id + ':n', ...(l ? [] : langkahU(x)), naik && 'umum:naik', tk && !s.ex.some(e => e.id === tk) && 'umum:tingkat', uSet(e, j), uTarget(e), !l && !x.nw && 'umum:sisa'].filter(Boolean)); }, 420);
}
function aba() { // istirahat habis: mulai set berikutnya
  const s = kini(); if (!s) return; const n = s.ex.findIndex(e => !beres(e)); if (n < 0) return; const e = $('#story') ? s.ex[cur(s)] : s.ex[n], j = e.s.findIndex(q => !q.ok); if (j < 0) return;
  V.disapa = s.id + s.ex.indexOf(e); const baru = !e.s.some(q => q.ok); Suara.bilang(['umum:mulai', baru && e.id + ':n', ...(baru && !terakhir(e.id, s.id) ? langkahU(X[e.id]) : []), uSet(e, j), uTarget(e)].filter(Boolean));
}
// layar dijaga tetap menyala selama latihan berjalan, supaya aba-abanya tidak terputus
let wl = null; async function jaga() { const perlu = Suara.nyala && $('#story') && !document.hidden && mulai(kini()); try { if (perlu && !wl) { wl = await navigator.wakeLock?.request('screen'); wl?.addEventListener('release', () => wl = null); } else if (!perlu && wl) { await wl.release(); wl = null; } } catch { wl = null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) return; jaga(); });
document.addEventListener('pointerup', () => { if (Suara.nyala || Suara.konteks) Suara.buka(); }, true); document.addEventListener('keydown', () => { if (Suara.nyala) Suara.buka(); }, true);
const tombolSuara = () => { const b = $('#suara'); b.hidden = rute() !== 'hari-ini' || !$('#story'); b.innerHTML = ic(Suara.nyala ? 'suara' : 'bisu'); b.setAttribute('aria-pressed', Suara.nyala); b.setAttribute('aria-label', Suara.nyala ? 'Matikan pelatih suara' : 'Nyalakan pelatih suara'); };
const gerakOk = () => !matchMedia('(prefers-reduced-motion:reduce)').matches;
function aktif(i) {
  if (V.op !== i) V.sj = null; V.op = i; const pg = $('#pg'); pg.querySelectorAll('.sl').forEach((n, k) => n.classList.toggle('on', k === i)); logR();
  const n = pg.children[i], x = X[kini().ex[i].id]; A.el = n.querySelector('.fig3'); A.id = x.id; A.p = 0; A.t = 0; tampil3(); main(!x.diam && gerakOk()); sapa();
}
function ke(i, y) { const pg = $('#pg'); if (!pg) return; pg.scrollTo({ left: i * pg.clientWidth, behavior: gerakOk() ? 'smooth' : 'auto' }); }
let rp = null;
function pasang() {
  rp?.disconnect(); const pg = $('#pg'); if (!pg) return; const i = cur(kini()); let t = 0, w = 0;
  rp = new ResizeObserver(() => { if (pg.clientWidth !== w) { w = pg.clientWidth; pg.scrollLeft = cur(kini()) * w; } }); rp.observe(pg);
  pg.scrollLeft = i * pg.clientWidth; aktif(i);
  pg.addEventListener('scroll', () => { A.tunda = true; clearTimeout(t); t = setTimeout(() => { A.tunda = false; const k = Math.round(pg.scrollLeft / pg.clientWidth); if (pg.isConnected && k !== V.op && pg.clientWidth === w) aktif(k); }, 70); }, { passive: true });
  pg.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); ke(Math.max(0, Math.min(pg.children.length - 1, V.op + n))); } });
}

/* ---------- jadwal ---------- */
const jmlSet = w => w?.ex.reduce((a, e) => a + (X[e[0]]?.u === 'mnt' ? 0 : num(e[1]) || 0), 0) || 0;
const menitW = w => menit(w.ex.filter(e => X[e[0]]).map(([id, n, lo]) => ({ id, lo, s: Array(+n || 1) })));
function vJadwal() {
  const P = S.plan, now = dow(new Date()), h = V.hr ?? (P.week[now] ? now : [1, 2, 3, 4, 5, 6].map(n => (now + n) % 7).find(i => P.week[i]) ?? now), W = P.w[P.week[h]];
  return `${kop('Jadwal')}<div class="wrap jdw"><button class="pil kep" data-a="program">${esc(PROGRAM[P.preset]?.n || 'Program sendiri')}${ic('bawah')}</button>
  <button class="mulai1" data-a="hmulai">${ic('jadwal')}<span><b>${P.mulai ? `Hari pertama ${namaT(P.mulai, 1)}` : 'Pilih hari pertama'}</b><small>${P.mulai ? (P.mulai > today() ? 'Ketuk untuk menggeser' : `Minggu ke-${mingguKe()}. Ketuk untuk mulai ulang`) : 'Ketuk tanggalnya, jadwal mengikuti sendiri'}</small></span>${ic('kanan')}</button>
  <div class="wk" role="group" aria-label="Pilih hari">${HARI.map((n, i) => { const w = P.w[P.week[i]]; return `<button data-a="hr" data-i="${i}" class="${w ? 'ada ' + jenis(w) : ''} ${i === now ? 'now' : ''}" aria-pressed="${i === h}" aria-label="${n}, ${w ? `${esc(w.n)}, ${JNS[jenis(w)] || ''}` : 'istirahat'}"><span>${n.slice(0, 3)}</span><i></i></button>`; }).join('')}</div><div class="lgd">${lencana('kal')}${lencana('gym')}</div>
  <section><div class="jd"><div><h2>${W ? esc(W.n) : 'Istirahat'}</h2><p class="mut">${W ? `${W.ex.length} latihan, ${jmlSet(W)} set, sekitar ${menitW(W)} menit` : 'Beri otot jeda sebelum dilatih lagi.'}</p></div><button class="pil" data-a="hari" data-i="${h}">Ubah</button></div>
  ${W ? `<div class="isi">${W.ex.filter(e => X[e[0]]).map(([id, n, lo, hi]) => `<a href="#${id}">${gbr(X[id])}<span>${X[id].n}<small>${esc(n)} × ${esc(lo)}–${esc(hi)}${X[id].u ? ' ' + X[id].u : ''}</small></span></a>`).join('')}</div>` : ''}</section>
  <div class="kaki2"><button data-a="lset">Set per otot seminggu${ic('kanan')}</button><button data-a="lalasan">Kenapa disusun begini${ic('kanan')}</button></div></div>`;
}
function vSet(P) {
  const R = setOtot(P).sort((a, b) => b.t - a.t), mx = Math.max(12, R[0].t);
  return `<div class="vs"><p class="mut">Otot utama dihitung satu set, otot pembantu setengah. Garis tegak menandai 10 set, patokan untuk otot fokus.</p>
  <ul style="--g10:${1000 / mx}%">${R.map(r => `<li class="${r.t >= 10 ? 'cukup' : ''}"><span>${r.n}</span><i><u style="width:${r.t / mx * 100}%"></u></i><b>${f(r.t)}</b></li>`).join('')}</ul>
  <p class="mut">Baru pertama kali? Kerjakan 2 set tiap gerakan selama dua minggu pertama, lalu ikuti jumlah penuhnya.</p></div>`;
}
const vAlasan = () => `<div class="als">${ALASAN.map(([j, k, u]) => `<details><summary><b>${j}</b></summary><p>${k}</p><p class="sbr">${u.map(([n, d]) => `<a href="https://doi.org/${d}" target="_blank" rel="noopener">${n}</a>`).join(', ')}</p></details>`).join('')}<p class="mut">Studi dicari lewat PubMed dan dibaca abstraknya. Studi kalisteniknya kecil, 18 sampai 30 orang, dan berlangsung 4 sampai 12 minggu. Belum ada yang menguji kalistenik tujuh hari seminggu secara langsung, jadi kurangi set atau ambil hari istirahat kalau sendi mulai nyeri. Jumlah set per gerakan dan pilihan harinya adalah penerapan dari temuan itu, bukan program yang diuji langsung.</p></div>`;
const gbr = x => `<span class="gb"><img class="fig" src="gambar/${x.id}-k.webp" alt="" width="480" height="400" loading="lazy" decoding="async"></span>`;
const buka = (t, h) => { sheet.innerHTML = `<div class="sh"><h2 id="sheet-t">${t}</h2><button class="x" data-a="tutup" aria-label="Tutup">×</button></div>${h}`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
const pilih = (t, a, sel, rest, extra = '', atas = '') => buka(t, atas + Object.entries(S.plan.w).map(([k, w]) => `<button class="opt" data-a="${a}" data-w="${esc(k)}" ${extra} aria-pressed="${k === sel}"><span>${esc(w.n)}<small>${JNS[jenis(w)] ? JNS[jenis(w)] + ', ' : ''}${w.ex.length} latihan, ${jmlSet(w)} set</small></span></button>`).join('') + (rest ? `<button class="opt" data-a="${a}" data-w="" ${extra} aria-pressed="${!sel}"><span>Istirahat</span></button><div class="aksi"><button class="lnk" data-a="baru" ${extra}>Buat latihan baru</button></div>` : ''));
function editor() {
  const k = V.ed, w = S.plan.w[k], y = sheet.scrollTop; if (!w) return sheet.close();
  buka('Ubah isi', `<label class="lbl" for="wn">Nama latihan</label><input id="wn" class="kotak" value="${esc(w.n)}" maxlength="40" autocomplete="off"><p class="mut" style="margin:14px 0 6px">Ketuk gerakan untuk mengatur set, urutan, atau menghapusnya.</p>
  ${w.ex.map(([id, n, lo, hi], i) => { const u = X[id]?.u ? satuan(X[id]) : 'rep', on = V.edo === i; return `<div class="ed ${on ? 'on' : ''}"><button class="edh" data-a="edo" data-i="${i}" aria-expanded="${on}"><b>${X[id]?.n || esc(id)}</b><small>${esc(n)} × ${esc(lo)}–${esc(hi)}</small></button>${on ? `<div class="num">${[['Set', n], [`Min ${u}`, lo], [`Maks ${u}`, hi]].map(([l, v], j) => `<label>${l}<input class="kotak" id="e${i}-${j}" data-e="${j + 1}" data-i="${i}" inputmode="numeric" autocomplete="off" value="${f(num(v))}"></label>`).join('')}</div>
  <div class="edt"><button data-a="naik" data-i="${i}" ${i ? '' : 'disabled'}>Naikkan</button><button data-a="turun" data-i="${i}" ${i < w.ex.length - 1 ? '' : 'disabled'}>Turunkan</button><button class="hps" data-a="buang" data-i="${i}">Hapus</button></div>` : ''}</div>`; }).join('')}
  <div class="aksi">${w.ex.length < 8 ? '<button class="btn full" data-a="tambah">Tambah gerakan</button>' : '<span class="mut">Maksimal 8 gerakan per sesi.</span>'}<button class="lnk hps" data-a="hapusw">Hapus sesi ini</button></div>`); sheet.scrollTop = y;
}

/* ---------- hari pertama: ketuk tanggalnya, jadwal berikutnya mengikuti ---------- */
function mundur() { // pola diputar sampai diawali hari latihan, supaya hari pertama pasti latihan
  const P = pola(S.plan), i = P.findIndex(k => S.plan.w[k]?.ex.length); return i < 0 ? null : putarW(P, -i);
}
function kalMulai() {
  const P = mundur(); if (!P) return buka('Hari pertama', '<p class="mut">Isi dulu jadwalnya, baru pilih hari pertama.</p>');
  const M = V.hm, [y, m] = V.hb, n = new Date(y, m + 1, 0).getDate(), off = dow(new Date(y, m, 1)), y0 = sheet.open ? sheet.scrollTop : 0, sudah = new Set(semua().filter(mulai).map(s => s.d));
  const di = k => { if (!M || k < M) return null; return P[Math.round((tgl(k) - tgl(M)) / 864e5) % 7]; };
  buka('Hari pertamamu', `<p class="mut">Ketuk tanggal mulainya. Jadwal berikutnya mengikuti sendiri.</p>
  <div class="jd" style="margin-top:18px"><h3>${BLN[m]} ${y}</h3><div class="pas"><button class="bul" data-a="hbln" data-n="-1" aria-label="Bulan sebelumnya">${ic('kiri')}</button><button class="bul" data-a="hbln" data-n="1" aria-label="Bulan berikutnya">${ic('kanan')}</button></div></div>
  <div class="cal hm">${HARI.map(h => `<span>${h.slice(0, 3)}</span>`).join('')}${'<i></i>'.repeat(off)}${Array.from({ length: n }, (_, i) => { const k = iso(new Date(y, m, i + 1)), w = di(k); return `<button data-a="hpilih" data-k="${k}" class="${k === M ? 'satu' : w ? 'lat ' + (jenis(S.plan.w[w]) || 'kal') : ''} ${k === today() ? 'now' : ''}" aria-pressed="${k === M}" aria-label="${namaT(k)}${w ? ', ' + esc(S.plan.w[w].n) : ''}">${i + 1}${sudah.has(k) ? '<i></i>' : ''}</button>`; }).join('')}</div>
  ${M ? `<ul class="hket">${Object.keys(JNS).filter(j => P.some(k => jenis(S.plan.w[k]) === j)).map(j => `<li><i class="${j}"></i>${JNS[j]}</li>`).join('')}</ul><p class="hdf">${P.filter(k => S.plan.w[k]).map(k => esc(S.plan.w[k].n)).join(' → ')}</p><div class="aksi"><button class="btn full" data-a="hsimpan">Mulai ${M === today() ? 'hari ini' : namaT(M)}</button></div>` : ''}`); sheet.scrollTop = y0;
}

/* ---------- alat ---------- */
const kartuAlat = x => `<a class="tile" href="#${x.id}">${gbr(x)}<b>${x.n}</b><small>${x.ot.split(',')[0].split(' (')[0]}</small></a>`;
const URUT = ['dorong', 'tarik', 'kaki', 'inti'], saring = () => LATIHAN.filter(x => (!V.g || x.g === V.g || (V.g === 'kal' && x.kal) || (V.g === 'gym' && !x.kal)) && (!V.q || [x.n, x.al, x.ot, x.cari, Atlas.cari(x.id)].join(' ').toLowerCase().includes(V.q.toLowerCase())));
const isiAlat = () => { const L = saring(); return URUT.map(g => { const B = L.filter(x => x.g === g); return B.length ? `<section>${GRUP[V.g] ? '' : `<h2>${GRUP[g].n}</h2>`}<div class="kisi">${B.map(kartuAlat).join('')}</div></section>` : ''; }).join('') || '<p class="mut">Tidak ada yang cocok. Coba kata lain, misalnya "dada" atau "palang".</p>'; };
function vAlat() {
  return `${kop('Gerakan')}<div class="wrap alt0"><label class="cr">${ic('cari')}<input id="cari" type="search" placeholder="Cari gerakan atau otot" aria-label="Cari gerakan atau otot" value="${esc(V.q || '')}"></label>
  <div class="sar" role="group" aria-label="Kelompok"><button data-a="grup" data-g="" aria-pressed="${!V.g}">Semua</button>${Object.keys(JNS).map(k => `<button data-a="grup" data-g="${k}" aria-pressed="${V.g === k}">${JNS[k]}</button>`).join('')}${URUT.map(k => `<button data-a="grup" data-g="${k}" aria-pressed="${V.g === k}">${GRUP[k].n}</button>`).join('')}</div>
  <div id="cards">${isiAlat()}</div><div class="kaki2"><button data-a="dasar">Dasar sebelum mulai${ic('kanan')}</button></div></div>`;
}
const vDasar = () => `<div class="base">
  <section><h3>Naik tingkat di kalistenik</h3><ol class="steps"><li>Kerjakan gerakanmu sampai semua set mencapai batas atas, misalnya 3 × 20 push up.</li><li>Aplikasi menawarkan anak tangga berikutnya, misalnya decline push up.</li><li>Mulai lagi dari batas bawah. Kalau terlalu berat, turun satu anak tangga.</li></ol></section>
  <section><h3>Bentuk badan lebih penting dari jumlah</h3><p>Berhenti saat gerakannya mulai berantakan. Turun 2–3 detik dan gerak penuh membuat berat badan yang sama terasa jauh lebih berat.</p></section>
  <section><h3>Memilih beban di mesin gym</h3><div class="pin"><div class="a"><i>5</i></div><div class="a"><i>10</i></div><div class="a"><i>15</i><span class="p">← pin di sini</span></div><div><i>20</i></div><div><i>25</i></div></div><p>Tusukkan pin ke lubang di angka yang dipilih. Semua lempeng berwarna terangkat, jadi bebannya 15. Cek satuannya, kg atau lbs.</p></section>
  <section><h3>Sisakan 1–3 repetisi</h3><div class="rir"><div><b>5+</b>terlalu ringan</div><div><b>3</b>pas</div><div><b>1</b>pas</div><div><b>0</b>terlalu berat</div></div><p>Setelah set selesai, tanya: berapa kali lagi yang masih kuat dengan gerakan rapi?</p></section>
  <section><h3>Menambah beban di gym</h3><ol class="steps"><li>Mulai di batas bawah, misalnya 10 repetisi.</li><li>Tambah repetisi tiap minggu sampai semua set mencapai batas atas.</li><li>Naikkan beban sedikit, lalu ulangi dari batas bawah.</li></ol></section>
  <section><h3>Istilah</h3><dl class="kata"><dt>Rep</dt><dd>Satu gerakan penuh, turun dan naik.</dd><dt>Set</dt><dd>Sekumpulan rep tanpa berhenti.</dd><dt>3 × 10–12</dt><dd>3 set, tiap set 10 sampai 12 rep.</dd><dt>Istirahat</dt><dd>Jeda antar set, 1–2 menit.</dd></dl></section>
  <section><h3>Sopan di gym</h3><p>Lap alat setelah dipakai. Kembalikan dumbbell dan lempeng ke rak. Saat istirahat lama, persilakan orang lain bergantian.</p></section>
  <section><h3>Kapan harus berhenti</h3><p>Nyeri tajam di sendi, nyeri dada, pusing, atau sesak yang tidak biasa: hentikan latihan dan cari bantuan. Kalau punya penyakit jantung, tekanan darah tinggi, atau cedera, tanya dokter dulu.</p></section></div>`;
const SUMBER = `<details class="smb"><summary><b>Sumber model 3D dan suara</b></summary><p>human-muscle-rig © 2026 Robin Neubauer, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Diadaptasi dari <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, CC BY 4.0. Di sini tubuh prianya yang dipakai, animasi bawaannya dibuang, ukuran dan isi ototnya disesuaikan, rambut ditambahkan, permukaannya disederhanakan, warna dan serat ototnya dibuat baru, begitu juga pose dan alatnya.</p><p>Suara pelatih adalah suara buatan komputer dari <a href="https://github.com/supertone-inc/supertonic" target="_blank" rel="noopener">Supertonic 3</a> (Supertone Inc., OpenRAIL-M).</p></details>`;
const TABD = { cara: 'Cara pakai', otot: 'Otot aktif' };
const ruas = (O, a, k) => `<div class="ruas" role="group">${Object.entries(O).map(([i, n]) => `<button data-a="${a}" data-k="${i}" aria-pressed="${i === k}">${n}</button>`).join('')}</div>`;
// tangga gerakan: yang sudah mencapai target dicentang, yang sedang dibuka disorot
function tangga(x) {
  const T = tanggaDari(x.id); if (!T) return ''; const plan = new Set(Object.values(S.plan.w).flatMap(w => w.ex.map(e => e[0])));
  return `<section><h2>Tangga ${T.n.toLowerCase()}</h2><ol class="tgg">${T.i.map((id, n) => { const y = X[id], m = rekor(id), ok = y.nw ? m >= y.hi : m > 0; return `<li class="${ok ? 'sdh' : ''}"><a href="#${id}" ${id === x.id ? 'aria-current="true"' : ''}><i>${ok ? CEK : n + 1}</i>${gbr(y)}<span>${y.n}<small>${m ? `Terbaikmu ${f(m)} ${y.nw ? satuan(y) : 'kg'}, ` : ''}${y.nw ? `target ${y.hi} ${satuan(y)}` : 'tambah beban pelan-pelan'}${plan.has(id) ? '. Ada di programmu' : ''}</small></span></a></li>`; }).join('')}</ol></section>`;
}
function vDetail(x) {
  const l = terakhir(x.id), m = rekor(x.id), t = TURUN.has(x.id), a = x.arah || (x.putar || x.diam ? null : ['Awal', 'Akhir']);
  return `<div class="two" id="otot" data-t="${V.dt}"><div class="stage"><header class="kop wrap"><button class="bul" data-a="balik" aria-label="Kembali">${ic('kiri')}</button><h1>${x.n}</h1><p>${x.ot}</p></header><div class="wrap">${ruas(TABD, 'tabd', V.dt)}</div>
  <div class="pcara"><div class="pentas"><div class="fig3 bebas" id="anim" data-x="${x.id}" role="img" aria-label="Model 3D memperagakan ${x.n}. Geser untuk memutar.">${fig(x)}</div></div>
  <div class="ctl wrap" ${x.diam ? 'hidden' : ''}><button data-a="main" id="play" aria-label="Jeda atau putar"></button><div><input type="range" id="geser" min="0" max="100" value="0" aria-label="Geser posisi gerakan"><div class="fz"><span>${a ? a[0] : 'Putaran'}</span><span id="napas"></span><span>${a ? a[1] : ''}</span></div></div></div></div>
  <div class="potot">${Atlas.alat()}</div></div>
  <div class="wrap det"><div class="tcara"><div class="stat"><div><b>${x.s}<s> × </s>${x.lo}–${x.hi}</b><span>set × ${satuan(x)}</span></div>${x.rest ? `<div><b>${x.rest}</b><span>detik istirahat</span></div>` : ''}${m ? `<div><b>${f(m)}</b><span>${x.nw ? satuan(x) : 'kg'} terbaikmu</span></div>` : ''}</div>
  <section><p>${x.cari}</p><p class="mut" style="margin-top:6px">${x.nw ? 'Awalnya cukup' : 'Beban awal'} ${x.mulai}.</p></section>
  ${x.aman ? `<p class="warn">${ic('awas')}<span>${x.aman}</span></p>` : ''}
  <button class="btn full dgr" data-a="dengar" aria-pressed="false">${ic('suara')}<span>Dengarkan caranya</span></button>
  <section><h2>Atur dulu</h2><ol class="steps">${x.atur.map(s => `<li>${s}</li>`).join('')}</ol></section>
  <section><h2>Lakukan gerakannya</h2><ol class="steps">${x.gerak.map(s => `<li>${s}</li>`).join('')}</ol></section>
  <section><h2>Kesalahan yang sering</h2><div class="sb">${x.salah.map(([b, c]) => `<div><p>${b}</p><p class="k">${CEK}${c}</p></div>`).join('')}</div></section>
  ${tangga(x)}
  <section><h2>${x.kal ? 'Penggantinya' : 'Kalau alatnya dipakai orang'}</h2><div class="kisi">${x.alt.map(i => kartuAlat(X[i])).join('')}</div></section></div>
  <div class="totot">${Atlas.bagian(x.id, t)}</div></div></div>`;
}
/* animasi */
const A = { el: null, on: 0, p: 0, last: 0, id: null };
const PLAY = '<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';
const halus = t => t * t * (3 - 2 * t);
// model 3D dimuat setelah halaman tampil; sebelum siap, gambar diam dipakai
let M3 = null, P3 = null, A3 = null, gagal3 = false, gagalA = false;
const UKURAN = 2365638;
const modul = () => M3 ||= import('./panggung.js');
let P3j = null; const siap3 = () => P3j ||= (async () => { try { P3 = await (await modul()).panggung(); } catch (e) { console.error(e); gagal3 = true; } })();
async function tampil3() {
  const el = A.el, id = A.id; if (!el) return; lihat.disconnect(); A.tampak = true; lihat.observe(el);
  await siap3();
  if (!P3 || A.el !== el || A.id !== id) return; P3.latihan(id, el.classList.contains('bebas')); P3.ke(el); gambarF(A.t || 0, A.naik); el.classList.add('siap3'); document.querySelectorAll('.siap3').forEach(n => n !== el && n.classList.remove('siap3'));
}
// panggung hanya digambar saat terlihat; atlas baru dimuat saat bagian ototnya hampir terlihat
const lihat = new IntersectionObserver(q => { A.tampak = q.at(-1).isIntersecting; }, { threshold: .05 });
let dekat = null;
function atlas3(id) { dekat?.disconnect(); const w = $('#atlas3'); if (!w) return; dekat = new IntersectionObserver(q => { if (q.some(e => e.isIntersecting)) { dekat.disconnect(); muatAtlas(id); } }, { rootMargin: '0px' }); dekat.observe(w); }
async function muatAtlas(id) {
  const w = $('#atlas3'); if (!w) return;
  if (!A3 && !gagalA) try { A3 = await (await modul()).atlas(n => { const e = $('#muat3'); if (e) e.textContent = `Memuat model 3D, ${Math.min(99, Math.round(n / UKURAN * 100))}%`; }); } catch (e) { console.error(e); gagalA = true; }
  if (!w.isConnected || rute() !== id) return; if (!A3) { w.outerHTML = `<div class="wrap">${Atlas.datar(id)}</div>`; $('.alat3')?.remove(); Atlas.pilih(id, null); return; }
  $('#muat3')?.remove(); A3.saatTembus = on => { const b = $('#tembus'); if (b) b.setAttribute('aria-pressed', on); }; A3.ke(w); A3.tembus = false; A3.latihan(id, $('#lab3'), s => { const k = DARI[s.b]; if (k) aksi.mo(null, { m: k }); else { Atlas.lain(s); A3.sel = null; A3.warnai(); A3.minta(); Atlas.tandai(null); } });
  if (V.mo && Atlas.daftar(id).some(q => q.m === V.mo)) A3.pilih(V.mo, true);
}
function gambarF(t, naik) {
  const e = A.el; if (!e) return; const x = X[A.id]; A.t = t; A.naik = naik; if (P3 && P3.id === A.id && P3.c.parentNode === e) P3.di(t, !!A.on);
  const n = $('#napas'); if (n && naik != null && !x.putar) { const s = naik !== TURUN.has(A.id) ? 'Buang napas' : 'Tarik napas'; if (n.textContent !== s) n.textContent = s; }
}
let ng = 0; const setG = t => { if (++ng % 4) return; const g = $('#geser'); if (g) g.value = t * 100; };
let raf = 0;
function putar(ts) {
  if (!A.on || !A.el?.isConnected) { A.on = 0; return; }
  raf = requestAnimationFrame(putar); if (A.tampak === false || A.tunda) { A.last = 0; return; }
  const jeda = ts - (A.last || ts); if (P3?.separuh && A.last && jeda < 28) return; if (P3 && A.last && !P3.separuh) P3.irama(jeda);
  const x = X[A.id], dt = Math.min(80, jeda); A.last = ts;
  if (x.putar) { A.p = (A.p + dt / (x.id === 'sepeda' ? 1100 : 1300)) % 1; gambarF(A.p); setG(A.p); }
  else { // angkat 1,2 dtk, tahan, kembali 2,2 dtk
    const tr = TURUN.has(A.id), g1 = tr ? 2200 : 1200, g2 = tr ? 1200 : 2200, h = 450, tot = g1 + g2 + 2 * h; A.p = (A.p + dt) % tot; const q = A.p;
    const t = q < g1 ? halus(q / g1) : q < g1 + h ? 1 : q < g1 + h + g2 ? 1 - halus((q - g1 - h) / g2) : 0; gambarF(t, q < g1 + h / 2); setG(t);
  }
}
function main(on) { A.on = on; A.last = 0; const b = $('#play'); if (b) b.innerHTML = on ? PAUSE : PLAY; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(putar); }

/* ---------- progres ---------- */
function vProgres() {
  const all = semua().filter(mulai), d = new Date(), sn = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow(d)), mg = all.filter(s => s.d >= iso(sn) && s.d <= today()), hrM = new Set(mg.map(s => s.d)).size, tar = S.plan.week.filter(Boolean).length;
  const B = V.bln || (V.bln = [d.getFullYear(), d.getMonth()]), y = B[0], m = B[1], hit = new Map(all.map(s => [s.d, jenisS(s)])), n = new Date(y, m + 1, 0).getDate(), off = dow(new Date(y, m, 1));
  const ids = [...new Set(all.flatMap(s => s.ex.filter(e => e.s.some(q => q.ok)).map(e => e.id)))].filter(i => X[i]); if (!ids.includes(V.gx)) V.gx = ids[0];
  const jd = S.plan.week.map(w => jenis(S.plan.w[w])), mt = ['kal', 'gym'].map(j => ({ j, n: new Set(mg.filter(s => jenisS(s) === j).map(s => s.d)).size, t: jd.filter(q => q === j).length })).filter(q => q.n || q.t);
  const T = ids.length ? V.pt : 'kal', kg = Math.round(mg.reduce((a, s) => a + volume(s), 0));
  return `${kop('Progres')}<div class="wrap pro"><div class="ang"><b>${hrM}${tar ? `<s>/${tar}</s>` : ''}</b><p>latihan minggu ini${kg ? `<small>${kg.toLocaleString('id-ID')} kg diangkat sejak Senin</small>` : ids.length ? '' : '<small>Catatan muncul di sini setelah set pertama selesai.</small>'}</p></div>
  <div class="mtr">${mt.map(q => `<div class="${q.j}"><span class="jns ${q.j}">${JNS[q.j]}</span><u>${Array.from({ length: Math.max(q.t, q.n) }, (_, i) => `<i class="${i < q.n ? 'on' : ''}"></i>`).join('')}</u><b>${q.n}/${q.t}</b></div>`).join('')}</div>
  ${ids.length ? ruas({ kal: 'Kalender', beban: 'Beban', riw: 'Riwayat' }, 'tabp', T) : ''}
  ${T === 'kal' ? `<section><div class="jd"><h2>${BLN[m]} ${y}</h2><div class="pas"><button class="bul" data-a="bln" data-n="-1" aria-label="Bulan sebelumnya">${ic('kiri')}</button><button class="bul" data-a="bln" data-n="1" aria-label="Bulan berikutnya">${ic('kanan')}</button></div></div>
  <div class="cal">${HARI.map(h => `<span>${h.slice(0, 3)}</span>`).join('')}${'<i></i>'.repeat(off)}${Array.from({ length: n }, (_, i) => { const k = iso(new Date(y, m, i + 1)), pl = k >= today() && jadwalDi(k); return `<div class="${hit.has(k) ? 'hit ' + hit.get(k) : pl ? 'plan' : ''} ${k === today() ? 'now' : ''}">${i + 1}</div>`; }).join('')}</div><p class="ket"><span><i class="hit"></i>Kalistenik</span><span><i class="hit gym"></i>Gym</span><span><i class="plan"></i>Dijadwalkan</span></p></section>` : ''}
  ${T === 'beban' ? `<section><label class="plh"><select id="gx" aria-label="Pilih latihan">${ids.map(i => `<option value="${i}" ${i === V.gx ? 'selected' : ''}>${X[i].n}</option>`).join('')}</select>${ic('bawah')}</label><div class="chart" id="chart"></div></section>` : ''}
  ${T === 'riw' ? `<section class="his">${all.slice(0, V.semua ? 999 : 8).map(s => { const t = tgl(s.d); return `<details><summary><span><b>${esc(s.n)}</b><small>${HARI[dow(t)]}, ${t.getDate()} ${BLN[t.getMonth()]}</small></span></summary><ul class="ring">${s.ex.filter(e => X[e.id] && e.s.some(q => q.ok)).map(e => `<li><span>${X[e.id].n}</span><small>${ringkas(X[e.id], e.s.filter(q => q.ok))}</small></li>`).join('')}</ul><button class="lnk hps" data-a="hapuss" data-s="${esc(s.id)}">Hapus catatan ini</button></details>`; }).join('')}${all.length > 8 && !V.semua ? '<div class="aksi"><button class="lnk" data-a="semua">Tampilkan semua</button></div>' : ''}</section>` : ''}</div>`;
}
let ro = null;
function grafik() {
  const el = $('#chart'); ro?.disconnect(); if (!el) return; const x = X[V.gx], sat = x.nw ? satuan(x) : 'kg';
  const D = semua().filter(mulai).reverse().map(s => { const q = s.ex.filter(e => e.id === x.id).flatMap(e => e.s.filter(q => q.ok)); return q.length ? { d: s.d, v: Math.max(...q.map(q => num(x.nw ? q.r : q.kg) || 0)) } : null; }).filter(Boolean).slice(-20);
  const gb = () => {
    const w = el.clientWidth, h = 230, l = 40, r = 22, t = 34, b = 28; if (!w) return;
    const vs = D.map(p => p.v); let lo = Math.min(...vs), hi = Math.max(...vs); const st = [1, 2, 2.5, 5, 10, 20, 50, 100].find(s => (hi - lo + s) / s <= 4) || 200; lo = Math.max(0, Math.floor(lo / st) * st - (hi === lo ? st : 0)); hi = Math.max(lo + st * 2, Math.ceil(hi / st) * st);
    const PX = i => D.length === 1 ? (l + w - r) / 2 : l + (w - l - r) * i / (D.length - 1), PY = v => h - b - (h - b - t) * (v - lo) / (hi - lo), hari = s => tgl(s).getDate() + ' ' + BLN[tgl(s).getMonth()].slice(0, 3);
    let g = ''; for (let v = lo; v <= hi + .001; v += st) g += `<line x1="${l}" x2="${w - r + 8}" y1="${PY(v)}" y2="${PY(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${PY(v) + 4}" text-anchor="end">${f(v)}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${x.n}: dari ${f(D[0].v)} ke ${f(D.at(-1).v)} ${sat} dalam ${D.length} latihan" style="font:600 13px Manrope;fill:var(--mut)"><defs><linearGradient id="ga" x1="0" y1="0" x2="1" y2="0"><stop stop-color="var(--aks2)"/><stop offset="1" stop-color="var(--aks)"/></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--ros)" stop-opacity=".5"/><stop offset="1" stop-color="var(--ros)" stop-opacity="0"/></linearGradient></defs>${g}<path d="M${PX(0)} ${h - b}${D.map((p, i) => 'L' + PX(i) + ' ' + PY(p.v)).join('')}L${PX(D.length - 1)} ${h - b}Z" fill="url(#gb)"/><text x="${PX(0)}" y="${h - 6}" text-anchor="${D.length > 1 ? 'start' : 'middle'}">${hari(D[0].d)}</text>${D.length > 1 ? `<text x="${PX(D.length - 1)}" y="${h - 6}" text-anchor="end">${hari(D.at(-1).d)}</text>` : ''}<path d="${D.map((p, i) => (i ? 'L' : 'M') + PX(i) + ' ' + PY(p.v)).join('')}" fill="none" stroke="${D.some(p => p.v !== D[0].v) ? 'url(#ga)' : 'var(--aks)'}" stroke-width="2.5" stroke-linejoin="round"/>${D.map((p, i) => `<circle cx="${PX(i)}" cy="${PY(p.v)}" r="3.5" fill="var(--aks)"/>`).join('')}<circle id="gt" r="8" fill="none" stroke="var(--aks)" stroke-width="2"/></svg><div class="tip"></div>`;
    const tip = el.querySelector('.tip'), gt = el.querySelector('#gt'), tunjuk = i => { const p = D[i]; tip.textContent = `${hari(p.d)}: ${f(p.v)} ${sat}`; gt.setAttribute('cx', PX(i)); gt.setAttribute('cy', PY(p.v)); tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, PX(i) - tip.offsetWidth / 2)) + 'px'; };
    tunjuk(D.length - 1); el.firstChild.onpointermove = el.firstChild.onpointerdown = e => { const X0 = e.clientX - el.getBoundingClientRect().left; let k = 0; D.forEach((_, i) => { if (Math.abs(PX(i) - X0) < Math.abs(PX(k) - X0)) k = i; }); tunjuk(k); };
  };
  let lw = 0; ro = new ResizeObserver(() => { if (el.clientWidth !== lw) { lw = el.clientWidth; gb(); } }); ro.observe(el);
}

/* ---------- mode terang / gelap: pilihan disimpan di perangkat ini, 'auto' mengikuti pengaturan HP ---------- */
const MODE = { auto: 'Otomatis', light: 'Terang', dark: 'Gelap' };
const modeKini = () => document.documentElement.dataset.mode || 'auto';
function pasangMode(m) {
  if (m) { if (m === 'auto') delete document.documentElement.dataset.mode; else document.documentElement.dataset.mode = m; try { m === 'auto' ? localStorage.removeItem('mc-mode') : localStorage.setItem('mc-mode', m); } catch {} }
  $('#mode').innerHTML = ic('menu');
}

/* ---------- navigasi ---------- */
const TAB = { 'hari-ini': ['Hari ini', 'hari', vHari], jadwal: ['Jadwal', 'jadwal', vJadwal], alat: ['Gerakan', 'alat', vAlat], progres: ['Progres', 'progres', vProgres] };
const rute = () => { const h = location.hash.slice(1); return TAB[h] || X[h] ? h : 'awal'; };
let kini0 = null, tabA = 'hari-ini', pos = {};
function render() {
  const h = rute(), x = X[h], baru = h !== kini0, fok = document.activeElement?.id; V.dt = baru ? 'cara' : V.dt || 'cara'; V.pt ||= 'kal';
  if (baru && kini0) { pos[kini0] = V.y ?? 0; V.dalam = 1; } document.body.classList.toggle('d', !!x); document.body.classList.toggle('mk', h === 'awal'); if (h === 'awal') tabA = 'hari-ini'; else if (!x) tabA = h; else if (!kini0) tabA = 'alat';
  if (h === 'awal' && !baru && $('.awal')) { const B = document.createElement('div'); B.innerHTML = vAwal(); $('.muka > div').innerHTML = B.querySelector('.muka > div').innerHTML; return detik(); }
  if (!(x && !baru)) app.innerHTML = x ? vDetail(x) : h === 'awal' ? vAwal() : TAB[h][2]();
  $('#nav').innerHTML = Object.entries(TAB).map(([k, [n, i]]) => `<a href="#${k}" ${k === (x ? tabA : h) ? 'aria-current="page"' : ''}>${ic(i).replace(' class="ic"', '')}${n}</a>`).join('');
  if (baru) { kini0 = h; scrollTo(0, x ? 0 : pos[h] || 0); }
  else if (fok) document.getElementById(fok)?.focus({ preventScroll: true });
  if (baru || !x) { main(false); A.el = $('#anim'); if (A.el) { const q = X[A.el.dataset.x]; A.id = q.id; A.p = 0; gambarF(q.putar ? .1 : 0, true); tampil3(); main(!q.diam && gerakOk()); } }
  if (x) { if (baru) atlas3(h); Atlas.pilih(h, V.mo && AKTIF[h] && Atlas.daftar(h).some(q => q.m === V.mo) ? V.mo : null); }
  if (h === 'awal') awal3();
  window.MANDIRI?.rute(h); if (baru) { clearTimeout(ut); Suara.henti(); V.disapa = null; }
  if (h === 'hari-ini') pasang(); tombolSuara(); jaga();
  if (h === 'hari-ini' && baru && !S.tanya && !S.plan.mulai && !semua().length && !sheet.open) { S.tanya = 1; persist(); V.disapa = 'tunggu'; aksi.hmulai(); }
  if (h === 'progres' && V.gx) grafik(); detik();
}
addEventListener('scroll', () => { V.y = scrollY; }, { passive: true });
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); const y = V.y; render(); V.y = scrollY; });
let tt = 0, batal = null;
function toast(s, fn) { batal = fn; const t = $('#toast'); t.innerHTML = `<span>${s}</span>${fn ? '<button data-a="batal">Batalkan</button>' : ''}`; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 6000); }

/* ---------- timer ---------- */
let ac = null, bunyi = 1;
const nada = h => { try { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = h; g.gain.value = .2; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .22); } catch {} try { navigator.vibrate?.(120); } catch {} };
const bip = () => { try { [0, .25, .5].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = .18; o.connect(g).connect(ac.destination); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .14); }); } catch {} try { navigator.vibrate?.([200, 100, 200]); } catch {} };
function timer(d, n) { S.te = Date.now() + d * 1000; S.tl = d; S.tn = n; bunyi = 0; persist(); detik(); }
const TM = $('#timer');
function detik() {
  const wt = $('#tslot') || document.body; if (TM.parentNode !== wt) wt.append(TM);
  const s = (S.te - Date.now()) / 1000, T = TM, on = S.te && s > -20, ubah = T.hidden === !!on; T.hidden = !on; document.body.classList.toggle('t', !!on); if (ubah || (s <= 0 && !bunyi)) hintR(); if (!on) return;
  const r = Math.max(0, Math.ceil(s)); $('#tnum').textContent = Math.floor(r / 60) + ':' + p2(r % 60); $('#tbar').style.width = Math.max(0, s / S.tl * 100) + '%'; T.classList.toggle('fin', s <= 0);
  $('#tlab').textContent = s <= 0 ? 'Mulai lagi' : 'Istirahat. ' + S.tn; if (s <= 10 && s > 5 && S.tl > 25 && V.sl !== S.te) { V.sl = S.te; Suara.bilang(['umum:sepuluh']); }
  if (s <= 0 && !bunyi) { bunyi = 1; bip(); setTimeout(aba, 800); }
}
let hr = today(); setInterval(() => { detik(); if (today() !== hr) { hr = today(); if (hariL() === hr) V.op = null; V.bln = null; segar(); } }, 250);

/* ---------- hitungan tahan ---------- */
let tht = 0;
function hitungT() {
  const T = V.th, b = $('#tahan'); if (!T) return clearInterval(tht); if (!b || cur(kini()) !== T.i) { V.th = null; clearInterval(tht); return; }
  const q = (Date.now() - T.s) / 1000; b.classList.add('jln'); if (q >= 0 && !T.b) { T.b = 1; nada(660); } if (q >= T.n) return selesaiT(T.n);
  b.textContent = q < 0 ? `Siap, ${Math.ceil(-q)}` : `Tahan, ${Math.ceil(T.n - q)}`; b.setAttribute('aria-label', 'Berhenti dan catat');
}
function selesaiT(n) { const T = V.th; V.th = null; clearInterval(tht); if (!T) return; if (n < 1) return logR(); nada(990); ubah(s => s.ex[T.i].s[T.j].r = Math.min(n, 999)); aksi.cek(null, { i: T.i, j: T.j }); }

/* ---------- aksi ---------- */
const aksi = {
  ke(e, d) { if (sheet.open) sheet.close(); ke(+d.i); },
  geser(e, d) { ke(V.op + +d.n); },
  mo(e, d) { V.mo = d.m; Atlas.pilih(A.id, d.m); if (A3 && $('#atlas3')) { A3.pilih(d.m); if (e?.closest('.mlist')) $('#atlas3').scrollIntoView({ behavior: gerakOk() ? 'smooth' : 'auto', block: 'start' }); } },
  sisi(e, d) { A3?.hadap(+d.n); },
  tembus() { if (A3) A3.aturTembus(!A3.tembus); },
  jauh(e, d) { if (A3) { A3.tuju = null; A3.k.d = Math.min(6, Math.max(1.3, A3.k.d * +d.n)); A3.minta(); } },
  lihat(e, d) { location.hash = d.x; },
  hr(e, d) { V.hr = +d.i; render(); },
  cek(e, d) {
    ac ||= new (window.AudioContext || window.webkitAudioContext || Object)(); ac.resume?.();
    const i = +d.i, j = +d.j; let q, x, ex; if (V.th) { V.th = null; clearInterval(tht); }
    ubah(s => { ex = s.ex[i]; x = X[ex.id]; q = ex.s[j]; q.ok = q.ok ? 0 : 1; if (q.ok) { q.r ??= ex.hi; q.t = Date.now(); s.done = 0; } });
    V.sj = q.ok ? null : j; jaga(); if (!q.ok) { Suara.henti(); S.te = 0; persist(); detik(); } logR(); if (!q.ok) return; const hb = beres(ex), s = kini(), nx = s.ex.findIndex(e => !beres(e)); if (nx < 0) { S.te = 0; persist(); Suara.bilang([uPuji(), 'umum:tamat']); return detik(); }
    Suara.bilang([uPuji(), ...(hb ? ['umum:berikut', s.ex[nx].id + ':n'] : []), x.rest && 'umum:rest-' + x.rest].filter(Boolean)); if (hb) Suara.siapkan(s.ex[nx].id);
    if (x.rest) timer(x.rest, hb ? 'Berikutnya ' + X[s.ex[nx].id].n : `Lalu set ${ex.s.findIndex(q => !q.ok) + 1} ${x.n}`);
    if (hb) setTimeout(() => V.op === i && ke(nx), 650);
  },
  // hitungan untuk gerakan diam: 3 detik siap-siap, lalu mundur sampai target. Ketuk lagi untuk berhenti lebih awal
  tahan() {
    if (V.th) return selesaiT(Math.floor((Date.now() - V.th.s) / 1000)); const s = kini(), i = cur(s), e = s.ex[i], j = setKini(e);
    ac ||= new (window.AudioContext || window.webkitAudioContext || Object)(); ac.resume?.(); clearTimeout(ut); Suara.henti(); if (S.te) { S.te = 0; persist(); detik(); }
    V.th = { i, j, s: Date.now() + 3000, n: num(e.s[j].r) ?? e.hi, b: 0 }; jaga(); clearInterval(tht); tht = setInterval(hitungT, 200); hitungT();
  },
  naiktk(e, d) {
    const s = kini(), i = +d.i, id = s.ex[i].id, n = naikDari(id), P = S.plan.w[s.w]; if (!n || !P) return; const lp = clone(S.plan), ls = S.sesi[s.id] && clone(S.sesi[s.id]), x = X[n];
    P.ex = P.ex.map(q => q[0] === id ? [n, q[1], x.lo, x.hi] : q); simpan('plan');
    if (S.sesi[s.id]) { const q = S.sesi[s.id]; q.p = JSON.stringify([P.n, P.ex]); q.ex[i] = { id: n, lo: x.lo, hi: x.hi, s: q.ex[i].s.map(() => ({ kg: null, r: null, ok: 0 })) }; simpan(s.id); }
    V.op = i; render(); toast(`Naik ke ${x.n}.`, () => { S.plan = lp; simpan('plan'); if (ls) { S.sesi[s.id] = ls; simpan(s.id); } });
  },
  'set+'(e, d) { ubah(s => { const a = s.ex[d.i].s; a.push({ kg: a.at(-1)?.kg ?? null, r: null, ok: 0 }); }); logR(); },
  'set-'(e, d) { const l = kini().ex[d.i].s.at(-1), id = kini().id, i = d.i; ubah(s => s.ex[i].s.pop()); logR(); if (l.ok) toast('Set dihapus.', () => { S.sesi[id].ex[i].s.push(l); simpan(id); }); },
  selesai() { if (sheet.open) sheet.close(); if (!kini().ex.every(beres)) Suara.henti(); ubah(s => s.done = Date.now()); S.te = 0; persist(); V.op = null; detik(); render(); scrollTo(0, 0); },
  tukar(e, d) { lembarTukar(+d.i); }, tukarke(e, d) { tukarKe(+d.i, d.x); },
  lagi() { ubah(s => s.done = 0); V.op = null; render(); },
  ganti() { pilih('Latihan hari ini', 'pick', hariIni(), false); },
  pick(e, d) { S.pick = { d: hariL(), w: d.w }; persist(); V.op = null; sheet.close(); render(); scrollTo(0, 0); },
  hmulai() { V.hm = S.plan.mulai && S.plan.mulai >= today() ? S.plan.mulai : null; const d = V.hm ? tgl(V.hm) : new Date(); V.hb = [d.getFullYear(), d.getMonth()]; kalMulai(); },
  hbln(e, d) { const t = new Date(V.hb[0], V.hb[1] + +d.n, 1); V.hb = [t.getFullYear(), t.getMonth()]; kalMulai(); },
  hpilih(e, d) { V.hm = d.k; kalMulai(); sheet.scrollTop = 9999; sheet.querySelector(`[data-k="${d.k}"]`)?.focus({ preventScroll: true }); },
  hsimpan() {
    const l = clone(S.plan), pk = S.pick, P = mundur(); if (!V.hm || !P) return; S.plan.mulai = V.hm; S.plan.week = putarW(P, dow(tgl(V.hm))); S.pick = null; V.op = null; V.hr = null; V.disapa = null; S.tanya = 1; simpan('plan'); sheet.close(); render();
    toast(`Hari pertama: ${namaT(V.hm, 1)}.`, () => { S.plan = l; S.pick = pk; simpan('plan'); });
  },
  nol() { buka('Mulai dari nol?', `<p>Semua catatan latihan dihapus dan jadwal kembali ke awal. Setelah itu kamu memilih hari pertama lagi.</p>${window.MANDIRI ? '<p class="mut" style="margin-top:10px">Kalau ragu, cadangkan dulu di Pengaturan.</p>' : ''}<div class="aksi"><button class="btn full bhy" data-a="nolya">Hapus semua dan mulai lagi</button><button class="lnk" data-a="tutup">Tidak jadi</button></div>`); },
  nolya() {
    const lp = clone(S.plan), ls = clone(S.sesi), n = lp.preset; for (const k in S.sesi) if (!S.sesi[k].x) { S.sesi[k] = { ...S.sesi[k], ex: [], done: 0, x: 1 }; simpan(k); }
    S.plan = awal(PROGRAM[n] ? n : 'k'); Object.assign(S, { pick: null, te: 0, sp: null, tanya: 0 }); Object.assign(V, { op: null, hr: null, bln: null, semua: 0, disapa: null }); simpan('plan'); sheet.close(); render();
    toast('Semua catatan dihapus.', () => { for (const k in ls) if (!ls[k].x) { S.sesi[k] = ls[k]; simpan(k); } S.plan = lp; simpan('plan'); });
  },
  preset(e, d) {
    if (S.plan.preset != d.n && !d.y && !asli(S.plan)) return buka('Ganti program?', `<p>Jadwal yang sudah kamu ubah sendiri akan diganti dengan susunan ${esc(PROGRAM[d.n].n)}. Riwayat latihan tetap ada.</p><div class="aksi"><button class="btn full" data-a="preset" data-n="${esc(d.n)}" data-y="1">Ganti program</button><button class="lnk" data-a="tutup">Tidak jadi</button></div>`);
    sheet.close(); if (S.plan.preset == d.n && !d.y) return; V.hr = null; const l = clone(S.plan); S.plan = awal(d.n, l.mulai); S.pick = null; V.op = null; simpan('plan'); render(); toast('Program diganti.', () => { S.plan = l; simpan('plan'); }); },
  hari(e, d) { const k = S.plan.week[d.i], w = S.plan.w[k]; pilih(HARI[d.i], 'sethari', k, true, `data-i="${d.i}"`, w ? `<button class="btn full" data-a="edit" data-w="${esc(k)}">Ubah isi ${esc(w.n)}</button><p class="lbl" style="margin-top:22px">Atau ganti dengan</p>` : ''); },
  sethari(e, d) { S.plan.week[d.i] = d.w || null; if (+d.i === dow(new Date())) S.pick = null; V.op = null; V.hr = +d.i; simpan('plan'); sheet.close(); render(); },
  edit(e, d) { V.edo = null; V.ed = d.w; editor(); },
  baru(e, d) { const k = 'w' + Date.now().toString(36); S.plan.w[k] = { n: 'Latihan baru', ex: [] }; if (d.i != null) S.plan.week[d.i] = k; V.hr = d.i != null ? +d.i : V.hr; simpan('plan'); V.ed = k; V.edo = null; render(); editor(); },
  naik(e, d) { if (!S.plan.w[V.ed]) return editor(); const a = S.plan.w[V.ed].ex, i = +d.i; [a[i - 1], a[i]] = [a[i], a[i - 1]]; V.edo = V.edo === i ? i - 1 : V.edo === i - 1 ? i : V.edo; simpan('plan'); editor(); },
  turun(e, d) { aksi.naik(e, { i: +d.i + 1 }); },
  buang(e, d) { if (!S.plan.w[V.ed]) return editor(); V.edo = null; S.plan.w[V.ed].ex.splice(+d.i, 1); simpan('plan'); editor(); },
  tambah() { if (!S.plan.w[V.ed]) return editor(); const ada = S.plan.w[V.ed].ex.map(e => e[0]); buka('Tambah gerakan', LATIHAN.filter(x => !ada.includes(x.id)).map(x => `<button class="opt" data-a="masuk" data-x="${x.id}">${gbr(x)}<span>${x.n}<small>${x.ot}</small></span></button>`).join('')); },
  masuk(e, d) { if (!S.plan.w[V.ed]) return editor(); const x = X[d.x]; S.plan.w[V.ed].ex.push([x.id, x.s, x.lo, x.hi]); simpan('plan'); editor(); },
  hapusw() { const l = clone(S.plan), k = V.ed; delete S.plan.w[k]; S.plan.week = S.plan.week.map(w => w === k ? null : w); simpan('plan'); sheet.close(); render(); toast('Sesi dihapus.', () => { S.plan = l; simpan('plan'); }); },
  hapuss(e, d) { const k = d.s; S.sesi[k].x = 1; simpan(k); render(); toast('Catatan dihapus.', () => { delete S.sesi[k].x; simpan(k); }); },
  tutup() { sheet.close(); },
  mode() { buka('Pengaturan', `<p class="lbl">Tampilan</p>${ruas(MODE, 'setmode', modeKini())}<p class="lbl" style="margin-top:26px">Pelatih suara</p>${ruas({ 1: 'Nyala', 0: 'Mati' }, 'atursuara', Suara.nyala ? '1' : '0')}<p class="mut" style="font-size:14px;margin-top:10px">Menyebut gerakan, set, dan aba-aba istirahat. Kalau tidak terdengar, cek volume dan mode senyap HP.</p><p class="lbl" style="margin-top:26px">Catatan latihan</p><p id="stt">${status || 'Belum ada catatan'}</p>${window.MANDIRI?.pengaturan() || ''}<div class="atr"><button data-a="hmulai">Mulai ulang dari hari pertama</button><button class="hps" data-a="nol">Hapus semua catatan</button><a href="#awal">Buka sampul</a>${SUMBER}</div>`); },
  setmode(e, d) { pasangMode(d.k); aksi.mode(); },
  program() { buka('Program', URUTP.map(n => `<button class="opt" data-a="preset" data-n="${n}" aria-pressed="${S.plan.preset == n}"><span>${PROGRAM[n].n}<small>${PROGRAM[n].d}</small></span></button>`).join('')); },
  lset() { buka('Set per otot seminggu', vSet(S.plan)); }, lalasan() { buka('Kenapa disusun begini', vAlasan()); }, dasar() { buka('Dasar sebelum mulai', vDasar()); }, daftar,
  tabd(e, d) { V.dt = d.k; const w = $('.two'); w.dataset.t = d.k; w.querySelectorAll('.ruas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === d.k)); if (d.k === 'cara') tampil3(); },
  dengar() {
    const b = $('.dgr'), x = X[rute()]; if (!b || !x) return; const li = [...document.querySelectorAll('.tcara .steps')].map(o => [...o.children]), bersih = () => { document.querySelectorAll('.steps .baca').forEach(n => n.classList.remove('baca')); b.setAttribute('aria-pressed', 'false'); b.lastElementChild.textContent = 'Dengarkan caranya'; };
    if (b.getAttribute('aria-pressed') === 'true') { Suara.henti(); return bersih(); }
    Suara.buka(); b.setAttribute('aria-pressed', 'true'); b.lastElementChild.textContent = 'Berhenti'; const no = V.dn = (V.dn || 0) + 1;
    Suara.bilang([x.id + ':n', 'umum:atur', ...x.atur.map((_, i) => `${x.id}:a${i}`), 'umum:gerak', ...langkahU(x)], { paksa: 1, saat(k) { if (!b.isConnected) return; const m = k.match(/:([ag])(\d)$/); document.querySelectorAll('.steps .baca').forEach(n => n.classList.remove('baca')); const n = m && li[m[1] === 'a' ? 0 : 1]?.[m[2]]; if (n) { n.classList.add('baca'); n.scrollIntoView({ behavior: gerakOk() ? 'smooth' : 'auto', block: 'center' }); } } }).then(ok => { if (V.dn === no && b.isConnected) { bersih(); if (!ok && !Suara.konteks) toast('Suara tidak bisa diputar di perangkat ini.'); } });
  },
  suara() { Suara.atur(!Suara.nyala); if (Suara.nyala) { Suara.buka(); V.disapa = null; Suara.bilang(['umum:tes']); } tombolSuara(); jaga(); toast(Suara.nyala ? 'Pelatih suara nyala.' : 'Pelatih suara mati.'); },
  atursuara(e, d) { if ((d.k === '1') !== Suara.nyala) { Suara.atur(d.k === '1'); if (Suara.nyala) { Suara.buka(); Suara.bilang(['umum:tes']); } tombolSuara(); } aksi.mode(); },
  tabp(e, d) { V.pt = d.k; render(); },
  pset(e, d) { V.sj = +d.j; logR(); },
  langkah(e, d) { const s = kini(), i = cur(s), ex = s.ex[i], j = setKini(ex), q = ex.s[j], v = d.k === 'kg' ? num(q.kg) ?? 0 : num(q.r) ?? ex.hi; isiNilai(i, j, d.k, Math.min(999, Math.max(d.k === 'kg' ? 0 : 1, Math.round((v + +d.n) * 100) / 100))); logR(); $(`#log [data-a=langkah][data-k=${d.k}][data-n="${d.n}"]`)?.focus({ preventScroll: true }); },
  lanjut() { const s = kini(), n = s.ex.findIndex(e => !beres(e)); if (n === V.op) { V.sj = null; logR(); } else ke(n); },
  edo(e, d) { V.edo = V.edo === +d.i ? null : +d.i; editor(); },
  grup(e, d) { V.g = d.g; render(); },
  main() { main(!A.on); },
  balik() { if (V.dalam) history.back(); else location.replace('#' + tabA); },
  bln(e, d) { const t = new Date(V.bln[0], V.bln[1] + +d.n, 1); V.bln = [t.getFullYear(), t.getMonth()]; render(); },
  semua() { V.semua = 1; render(); },
  tplus() { S.te = Math.max(S.te, Date.now()) + 15000; S.tl = Math.max(S.tl, (S.te - Date.now()) / 1000); bunyi = 0; persist(); detik(); },
  tstop() { const lewat = S.te > Date.now(); S.te = 0; bunyi = 1; persist(); detik(); if (lewat) aba(); else Suara.henti(); },
  batal() { batal?.(); batal = null; $('#toast').hidden = true; V.op = null; render(); }
};
document.addEventListener('click', e => { if (e.target === sheet) return sheet.close(); const b = e.target.closest('[data-a]'); if (b) aksi[b.dataset.a]?.(b, b.dataset); });
sheet.addEventListener('close', () => { if ($('#story')) sapa(); if (V.ed || V.tunda) {
  const k = V.ed; if (k && S.plan.w[k]?.ex.length === 0) { delete S.plan.w[k]; S.plan.week = S.plan.week.map(w => w === k ? null : w); simpan('plan'); toast('Latihan tanpa gerakan tidak disimpan.'); } // sesi kosong dibuang
  V.ed = null; V.tunda = 0; render(); } });
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.k) isiNilai(+d.i, +d.j, d.k, num(t.value));
  else if (t.id === 'cari') { V.q = t.value; $('#cards').innerHTML = isiAlat(); }
  else if (t.id === 'geser') { main(false); gambarF(t.value / 100, null); $('#napas').textContent = ''; }
  else if (/^e\d|^wn$/.test(t.id) && !S.plan.w[V.ed]) sheet.close();
  else if (t.id === 'wn') { S.plan.w[V.ed].n = t.value.trim() || 'Latihan'; simpan('plan'); }
  else if (d.e) { const v = Math.round(num(t.value) || 0); if (v > 0) { const x = S.plan.w[V.ed].ex[d.i]; x[d.e] = d.e == 1 ? Math.min(v, 10) : v; simpan('plan'); } }
  else if (t.id === 'gx') { V.gx = t.value; grafik(); }
});
document.addEventListener('change', e => {
  const n = e.target.dataset.e, i = e.target.dataset.i, x = n && S.plan.w[V.ed]?.ex[i]; if (!x) return;
  if (x[3] < x[2]) { x[n == 2 ? 3 : 2] = x[n]; simpan('plan'); }
  for (const k of [1, 2, 3]) { const q = document.getElementById(`e${i}-${k - 1}`); if (q) q.value = f(num(x[k])); } const s = sheet.querySelector('.ed.on .edh small'); if (s) s.textContent = `${x[1]} × ${x[2]}–${x[3]}`;
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.k) e.target.blur(); });

// dipakai versi yang dipasang di HP (aplikasi.js) untuk mencadangkan dan memulihkan catatan
window.GYM = { buka, toast, data: () => clone({ plan: S.plan, sesi: S.sesi }), pulih(o) {
  let n = 0; const kosong = !semua().length; for (const [k, s] of Object.entries(o?.sesi || {})) { const a = S.sesi[k]; if (okSesi(s) && ((s.u || 0) > (a?.u || 0) || (a?.x && !s.x))) { S.sesi[k] = { ...clone(s), u: Math.max(s.u || 0, a?.u ? a.u + 1 : 0) }; if (!s.x) n++; } } // catatan yang sudah dihapus boleh dipulihkan
  const j = okPlan(o?.plan) && !!o.plan.u && (kosong || o.plan.u > (S.plan.u || 0)); if (j) S.plan = segarkan(clone(o.plan)); persist(); V.op = null; render(); return { n, j };
} };

const hot = window.claude?.hot, boot = d => { if (d?.v) V = { ...V, ...d.v, ed: null }; pasangMode(); if (rute() === 'awal' && !location.hash && S.te > Date.now()) history.replaceState(null, '', '#hari-ini'); render(); if (d?.v?.y) scrollTo(0, d.v.y); detik(); hubung().catch(() => setStatus('Tersimpan di HP ini saja')); };
hot?.snapshot?.(() => ({ v: { op: V.op ?? null, g: V.g || '', q: V.q || '', gx: V.gx || null, y: scrollY } }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
