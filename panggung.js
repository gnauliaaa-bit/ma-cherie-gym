// Dua tampilan 3D: Panggung (gerakan latihan + alat) dan Atlas3D (tubuh diam, otot bernomor, tembus pandang).
import { muat, Tubuh, THREE, V, WARNA3D, siluet, lapisDada } from './tubuh3d.js';
import { G3, poseDi, Alat } from './gerak3d.js';
const D = Math.PI / 180, RASIO = 1.2, FOV = 26, jepit = (a, b, c) => Math.min(c, Math.max(b, a));
const peran = id => { const k = AKTIF[id], r = {}; for (const q of 'tsa') for (const m of k[q]) r[m] = q; return r; };
const pewarna = id => { const r = peran(id); return s => WARNA3D[r[DARI[s.b]]]; };

// kelas chip grafis: 0 hemat (mis. Mali-G52 di Galaxy A22), 1 sedang, 2 kencang (iPhone)
let kelas = null;
function kelasGPU() {
  if (kelas != null) return kelas; let n = ''; try { const g = document.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
  return kelas = /Mali-(T|4|G3|G5[0-7])|Adreno[^0-9]*[3-5]\d\d|Adreno[^0-9]*6[01]\d|PowerVR/i.test(n) ? 0 : /Apple|Adreno[^0-9]*[78]\d\d|RTX|Radeon|Mali-G7[18]|Immortalis/i.test(n) ? 2 : 1;
}
class Tampilan {
  // ketajaman: 'gerak' saat bergerak, 'asli' (setajam layar) begitu diam
  get batas() { return [1.8, 2.4, 3][kelasGPU(this.R)]; }
  tajam(d) { if (Math.abs(d - this.dpr) < .02) return; this.dpr = d; this.w = 0; this.ukur(); }
  tenang() { clearTimeout(this.tt); this.tt = setTimeout(() => { if (!this.c.isConnected || this.sibuk) return; this.tajam(this.asli); this.gambar(); this.label?.(); }, 160); }
  minta() { this.tajam(this.gerak); this.tenang(); this.rq ||= requestAnimationFrame(() => { this.rq = 0; this.gambar(); this.label?.(); }); } // satu gambar per bingkai layar
  constructor(tubuh) {
    this.T = tubuh; this.R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.POSTER }); this.R.setClearColor(0, 0);
    this.c = this.R.domElement; this.c.className = 'kanvas3'; this.S = new THREE.Scene(); this.C = new THREE.PerspectiveCamera(FOV, 1, .1, 30); this.S.add(tubuh.akar);
    this.S.add(new THREE.HemisphereLight('#ffffff', '#8d8794', 1.45));
    for (const [c, i, x, y, z] of [['#ffffff', 2.3, -2, 3, 2.6], ['#fff0e8', 1, 2.6, 1.2, 1.2], ['#f2eeff', 1.8, .8, 2.2, -3]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); this.S.add(l); }
    this.k = { a: 0, e: 6, d: 4, p: V(0, .8, 0) }; this.w = this.h = 0; this.asli = Math.min(3, window.POSTER ? 1 : devicePixelRatio || 1); this.dpr = this.gerak = Math.min(this.batas, this.asli);
    this.ro = new ResizeObserver(() => { this.ukur(); this.gambar(); }); this.ro.observe(this.c.parentNode || document.body);
    this.c.addEventListener('webglcontextlost', e => e.preventDefault());
    this.c.addEventListener('webglcontextrestored', () => setTimeout(() => { this.w = 0; this.ukur(); this.gambar(); }, 60)); // layar kembali dari latar belakang
  }
  ke(wadah) { if (this.c.parentNode !== wadah) { wadah.prepend(this.c); this.ro.disconnect(); this.ro.observe(wadah); } this.ukur(); }
  ukur() { const p = this.c.parentNode; if (!p) return; const w = p.clientWidth, h = p.clientHeight; if (!w || !h || (w === this.w && h === this.h)) return; this.w = w; this.h = h; this.R.setPixelRatio(this.dpr); this.R.setSize(w, h, false); this.C.aspect = w / h; }
  kamera() {
    const k = this.k, A = this.w / this.h || 1, c = this.C, r = k.r ?? RASIO; c.fov = 2 * Math.atan(Math.tan(FOV * D / 2) * Math.max(1, r / A)) / D; c.updateProjectionMatrix();
    const a = k.a * D, e = k.e * D; c.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(k.d).add(k.p); c.lookAt(k.p); c.updateMatrixWorld();
  }
  gambar() { if (!this.w) return; this.kamera(); this.R.render(this.S, this.C); }
  // geser mendatar = putar; geser tegak tetap menggulir halaman
  bisaDiputar() {
    const c = this.c, P = new Map(); c.style.touchAction = 'pan-y'; let geser = 0, jarak = 0;
    c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); geser = 0; this.tuju = null; this.sibuk = false; });
    c.addEventListener('pointermove', e => {
      const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; P.set(e.pointerId, [e.clientX, e.clientY]); geser += Math.abs(dx) + Math.abs(dy);
      if (P.size > 1) { const [a, b] = [...P.values()], j = Math.hypot(a[0] - b[0], a[1] - b[1]); if (jarak) this.k.d = jepit(this.k.d * jarak / j, 1.2, 7); jarak = j; }
      else { this.k.a -= dx * .55; if (e.pointerType === 'mouse') this.k.e = jepit(this.k.e + dy * .3, -12, 55); }
      this.minta();
    });
    const lepas = e => { const ada = P.delete(e.pointerId); jarak = 0; if (ada && e.type === 'pointerup' && geser < 8) this.ketuk?.(e); };
    c.addEventListener('pointerup', lepas); c.addEventListener('pointercancel', lepas);
    c.tabIndex = 0; c.addEventListener('keydown', e => { const s = { ArrowLeft: 12, ArrowRight: -12 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); this.k.a += s; this.minta(); } });
  }
}

class Panggung extends Tampilan {
  constructor(t) {
    super(t); this.E = new Alat(); this.S.add(this.E.g); lapisDada(t); this.bisaDiputar();
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(20,2,16,.62)'); g.addColorStop(.55, 'rgba(20,2,16,.28)'); g.addColorStop(1, 'rgba(20,2,16,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    this.bay = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); this.bay.rotation.x = -Math.PI / 2; this.S.add(this.bay);
  }
  latihan(id, putarBebas) {
    this.c.style.pointerEvents = putarBebas ? 'auto' : 'none'; if (this.id === id) return; this.id = id; this.bay.visible = true; delete this.k.r; this.T.cat(pewarna(id));
    // bingkai mengikuti tubuh dan alat di sepanjang gerakan. Tubuh minimal mengisi 86% bingkai; alat yang menjulang boleh keluar tepi
    const k = this.k, tb = [], al = [], zx = [9, -9], xx = [9, -9], q = V(); [k.a, k.e] = G3[id].kam; k.d = 4; k.p.set(0, .8, 0);
    for (const t of window.POSE != null ? [window.POSE] : [0, .25, .5, .75, 1]) {
      this.T.pose(poseDi(id, t)); const kp = this.T.titik('head'); for (const s of [-.15, .15]) tb.push(V(kp.x + s, kp.y, kp.z), V(kp.x, kp.y + s * 1.25, kp.z), V(kp.x, kp.y, kp.z + s)); for (const p of this.T.wP) { zx[0] = Math.min(zx[0], p.z); zx[1] = Math.max(zx[1], p.z); xx[0] = Math.min(xx[0], p.x); xx[1] = Math.max(xx[1], p.x); for (const s of [-.075, .075]) tb.push(V(p.x, p.y + s, p.z), V(p.x + s, p.y, p.z), V(p.x, p.y, p.z + s)); }
      this.E.mulai(); G3[id].eq?.(this.E, this.T, t); this.E.selesai();
      for (const m of this.E.kol) if (m.visible) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); m.updateMatrixWorld(true); const b = m.geometry.boundingBox; for (let c = 0; c < 8; c++) al.push(V(c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld)); }
    }
    const w0 = this.w, h0 = this.h, kotak = L => { let a = 9, b = -9, c = 9, d = -9; for (const p of L) { q.copy(p).project(this.C); a = Math.min(a, q.x); b = Math.max(b, q.x); c = Math.min(c, q.y); d = Math.max(d, q.y); } return [a, b, c, d]; }, ka = V(), at = V();
    this.w = RASIO; this.h = 1; this.C.aspect = RASIO;
    for (let n = 0; n < 5; n++) {
      this.kamera(); const B = kotak(tb), A = kotak(al.length ? al : tb), F = [Math.min(A[0], B[0]), Math.max(A[1], B[1]), Math.min(A[2], B[2]), Math.max(A[3], B[3])], u = R => Math.max(R[1] - R[0], R[3] - R[2]) / 2;
      const sk = Math.min(u(F) / .95, u(B) / (window.POSE != null ? .76 : .86)), ps = (o, m) => { const c = (F[o] + F[o + 1]) / 2, r = .95 * sk; return jepit(c, B[o + 1] - r, B[o] + r); }, x = ps(0), y = ps(2), L = k.d * Math.tan(FOV * D / 2);
      ka.setFromMatrixColumn(this.C.matrixWorld, 0); at.setFromMatrixColumn(this.C.matrixWorld, 1); k.p.addScaledVector(ka, x * L * RASIO).addScaledVector(at, y * L); k.d *= sk;
    }
    this.w = w0; this.h = h0; if (h0) this.C.aspect = w0 / h0;
    this.bay.position.set((xx[0] + xx[1]) / 2, .004, (zx[0] + zx[1]) / 2); this.bay.scale.set(xx[1] - xx[0] + .9, zx[1] - zx[0] + .9, 1);
  }
  di(t, main) {
    this.sibuk = main; if (main) this.tajam(this.gerak); else this.tenang();
    this.T.pose(poseDi(this.id, t)); this.E.mulai(); G3[this.id].eq(this.E, this.T, t); this.E.selesai(); this.gambar();
  }
  // dipanggil tiap bingkai dengan jaraknya (md). Dinilai per 60 bingkai, sendatan sesaat dan masa pemanasan diabaikan.
  // HP lambat: ketajaman turun sekali saja (tidak di bawah 1,6), sesudah itu irama dikunci separuh supaya tetap rata
  irama(ms) {
    if (ms > 110 || ++this.nr < 0) return; this.jml += ms; if (this.nr < 60) return;
    const r = this.jml / 60; this.nr = this.jml = 0; if (r < 27) return void (this.berat = 0); if (++this.berat < 2) return;
    this.berat = 0; if (this.gerak > 1.6) this.gerak = 1.6; else this.separuh = true; this.nr = -30;
  }
}
Object.assign(Panggung.prototype, { nr: -90, jml: 0, berat: 0 });

const SAMPING = { dL: 62, ser: 58, eo: 38, tfl: 48, vl: 38, brd: 20, dA: 22, gmed: 140, dP: 160, tri: 165, lat: 158, bf: 165 };
class Atlas3D extends Tampilan {
  constructor(t, ringan) {
    super(t); this.k = { a: 0, e: 4, d: 3.95, p: V(0, .80, .03), r: .8 }; t.diam(); t.akar.updateMatrixWorld(true);
    // chip hemat: tubuh ringan dipakai kecuali saat tembus pandang, yang butuh otot dalam
    siluet(ringan || t); lapisDada(t); if (ringan) { lapisDada(ringan); this.r = ringan; ringan.diam(); this.S.add(ringan.akar); t.akar.visible = false; }
    // selubung tembus pandang di atas otot terpilih
    this.selubung = []; for (const [i, m] of t.mesh.entries()) if (i === 0 || i === 3) for (const mat of [new THREE.MeshBasicMaterial({ colorWrite: false }), new THREE.MeshStandardMaterial({ color: '#cfc6d6', roughness: .6, transparent: true, opacity: .2, depthWrite: false })]) { const s = new THREE.SkinnedMesh(m.geometry, mat); s.bind(m.skeleton, m.bindMatrix); s.frustumCulled = false; s.visible = false; s.renderOrder = mat.colorWrite ? 3 : 2; m.parent.add(s); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale); this.selubung.push(s); }
    // titik tengah tiap struktur
    this.pus = {}; this.pst = {}; const v = V(), P = t.meta.palette;
    for (const m of t.mesh) { const u = m.geometry.attributes.uv, n = u.count; for (let i = 0; i < n; i += 2) { const s = t.cell[Math.floor(u.getX(i) * P.cells)]; if (!s) continue; m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); const q = this.pus[s.id] ||= { p: V(), n: 0 }; q.p.add(v); q.n++; } }
    for (const q of Object.values(this.pus)) q.p.multiplyScalar(1 / q.n);
    if (kelasGPU(this.R) === 0) this.gerak = Math.min(1.6, this.asli); this.bisaDiputar(); this.ketuk = e => this.tunjuk(e);
  }
  pusat(m, sd) { return this.pst[m + sd] ||= this.hitung(m, sd); }
  hitung(m, sd) { const c = V(); let n = 0; for (const b of MODEL[m].split(' ')) { const q = this.pus[b + sd]; if (q) { c.addScaledVector(q.p, q.n); n += q.n; } } return c.multiplyScalar(1 / n); }
  latihan(id, over, pilih) { this.id = id; this.over = over; this.saatPilih = pilih; this.per = peran(id); this.daftar = Atlas.daftar(id); this.siapLabel(); this.sel = null; this.k.a = ANAT[this.daftar[0].m].v === 'b' ? 180 : 0; this.k.d = 3.95; this.k.p.set(0, .8, .03); this.warnai(); this.gambar(); this.label(); }
  warnai() {
    const r = this.per, S = this.sel, W = s => { const k = DARI[s.b]; return k && k === S ? WARNA3D.pilih : WARNA3D[r[k]]; };
    let h = null; if (this.tembus) { h = new Set(); for (const s of this.T.S) { const k = DARI[s.b]; if (r[k] || k === S) h.add(s.id); } }
    // otot yang tertutup fascia: warnai juga fascianya
    const f = {}; if (!this.tembus) for (const s of this.T.S) if (s.s && W(s)) for (const x of s.s) f[x] = W(s);
    this.T.cat(s => W(s) || f[s.id], h); if (this.r) { this.r.cat(s => W(s) || f[s.id]); this.r.akar.visible = !this.tembus; this.T.akar.visible = !!this.tembus; } this.selubung.forEach(m => m.visible = !!this.tembus);
  }
  pilih(m, diam) {
    this.sel = m; const a = ANAT[m]; if (a.dlm && !this.tembus) this.aturTembus(true, 1); this.warnai();
    const s = SAMPING[m], az = a.v === 'b' ? (s ?? 180) : (s ?? 0), c = this.pusat(m, '_r'), kini = this.k.a; let to = -az; to += Math.round((kini - to) / 360) * 360;
    if (diam) return this.gambar(), this.label();
    this.tuju = { a: to, y: jepit(c.y, .45, 1.15), d: 2.5 }; this.jalan();
  }
  hadap(a) { this.tuju = { a: a + Math.round((this.k.a - a) / 360) * 360, y: .8, d: 3.95 }; this.jalan(); }
  aturTembus(on, diam) { this.tembus = on; this.saatTembus?.(on); if (!diam) { this.warnai(); this.gambar(); this.label(); } }
  jalan() {
    cancelAnimationFrame(this.raf); if (matchMedia('(prefers-reduced-motion:reduce)').matches && this.tuju) { const t = this.tuju; this.k.a = t.a; this.k.p.y = t.y; this.k.d = t.d; this.tuju = null; }
    const f = () => { const t = this.tuju, k = this.k; if (t) { k.a += (t.a - k.a) * .14; k.p.y += (t.y - k.p.y) * .14; k.d += (t.d - k.d) * .14; if (Math.abs(t.a - k.a) < .3 && Math.abs(t.d - k.d) < .01) this.tuju = null; } this.sibuk = !!this.tuju; this.tajam(this.gerak); this.gambar(); this.label(); if (this.tuju && this.c.isConnected) this.raf = requestAnimationFrame(f); else this.tenang(); }; f();
  }
  siapLabel() {
    const o = this.over; o.innerHTML = `<svg width="100%" height="100%" aria-hidden="true">${this.daftar.map(q => `<g><path class="${ANAT[q.m].dlm ? 'dlm' : ''}"/><circle r="2.6"/></g>`).join('')}</svg>` + this.daftar.map(q => `<button class="m-${q.r}" data-a="mo" data-m="${q.m}" aria-label="${ANAT[q.m].n}">${q.no}</button>`).join('');
    const g = o.querySelectorAll('g'), b = o.querySelectorAll('button'); this.nod = this.daftar.map((q, i) => ({ q, g: g[i], p: g[i].firstChild, c: g[i].lastChild, b: b[i] }));
  }
  label() { // nomor di kiri-kanan dengan garis penunjuk
    if (!this.nod || !this.w) return; const W = this.w, H = this.h, L = [], C = this.C.position, sisi = [0, 0], P = V();
    for (const n of this.nod) {
      const q = n.q, a = ANAT[q.m], depan = Math.cos(this.k.a * D) * (a.v === 'd' ? 1 : -1); n.on = false; if (depan < (SAMPING[q.m] ? -.45 : .05) && !this.tembus) continue;
      const [A, B] = ['_r', '_l'].map(s => { P.copy(this.pusat(q.m, s)); const d = P.distanceTo(C); P.project(this.C); return { x: (P.x + 1) / 2 * W, y: (1 - P.y) / 2 * H, d }; });
      const kr = A.x < B.x ? A : B, kn = kr === A ? B : A, ki = Math.abs(A.d - B.d) > .06 ? (A.d < B.d ? A : B) === kr : sisi[0] <= sisi[1]; sisi[ki ? 0 : 1]++; const p = ki ? kr : kn; if (p.y < 6 || p.y > H - 6) continue; n.on = true; n.x = p.x; n.y = p.y; n.ki = ki; L.push(n);
    }
    for (const ki of [true, false]) { const N = L.filter(q => q.ki === ki).sort((a, b) => a.y - b.y); N.forEach(q => q.ty = jepit(q.y, 20, H - 20)); for (let n = 0; n < 60; n++) for (let i = 1; i < N.length; i++) { const d = 31 - (N[i].ty - N[i - 1].ty); if (d > .2) { N[i - 1].ty -= d / 2; N[i].ty += d / 2; } } const mn = N[0]?.ty - 18; if (mn < 0) N.forEach(q => q.ty -= mn); }
    for (const n of this.nod) { n.g.style.display = n.b.style.display = n.on ? '' : 'none'; if (!n.on) continue; const x = n.ki ? 20 : W - 20, s = n.q.m === this.sel; n.p.setAttribute('d', `M${x} ${n.ty.toFixed(1)}L${n.x.toFixed(1)} ${n.y.toFixed(1)}`); n.p.classList.toggle('sel', s); n.b.classList.toggle('sel', s); n.c.setAttribute('cx', n.x.toFixed(1)); n.c.setAttribute('cy', n.y.toFixed(1)); n.b.style.transform = `translate(${x - 14}px,${(n.ty - 14).toFixed(1)}px)`; }
  }
  tunjuk(e) {
    const r = this.c.getBoundingClientRect(), R = new THREE.Raycaster(); R.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.C);
    const P = this.T.meta.palette; for (const h of R.intersectObjects((this.r && !this.tembus ? this.r : this.T).mesh, false)) { const s = this.T.cell[Math.floor(h.uv.x * P.cells)]; if (!s || (this.tembus && !this.T.w[s.id][2])) continue; this.saatPilih?.(s); return; }
  }
}

const ada = {}, tubuh = async (jenis, lapor, jauh) => { const m = await muat(jenis, lapor); return new Tubuh(m.meta, m.gltf, jauh); };
const buat = (k, f) => ada[k] ||= f().catch(e => { ada[k] = null; throw e; });
export const panggung = () => buat('p', async () => new Panggung(await tubuh('gerak', null, kelasGPU() === 2 ? 2 : 1)));
export const atlas = lapor => buat('a', async () => { await panggung(); return new Atlas3D(await tubuh('penuh', lapor), kelas === 0 ? await tubuh('gerak') : null); });
export const setelKelas = k => { kelas = k; };
