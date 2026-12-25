// Mesin tubuh 3D: memuat model otot, mewarnai otot, dan memutar rangka ke suatu pose.
// Model: human-muscle-rig (CC BY 4.0), lihat model/NOTICE.md. Satuan meter, y ke atas, badan menghadap +z.
import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_js.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), rad = Math.PI / 180;
const v = a => V(a[0], a[1], a[2]);
const X = V(1), Y = V(0, 1), putar = (ax, d) => Q().setFromAxisAngle(ax, d * rad);
const bingkai = (arah, sumbu) => { const y = arah.clone().normalize(), x = sumbu.clone().addScaledVector(y, -sumbu.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)); };
// rotasi yang membawa (arah0, engsel0) ke (arah1, engsel1)
const bawa = (a0, h0, a1, h1) => Q().setFromRotationMatrix(bingkai(a1, h1).multiply(bingkai(a0, h0).transpose()));

// dua mesh dengan rangka yang sama: 'gerak' berisi hanya permukaan yang terlihat dari luar (46 ribu segitiga), 'penuh' lengkap dengan otot dalam (168 ribu)
const BERKAS = { gerak: 'model/tubuh-gerak.json', penuh: 'model/tubuh-mesh.json' }, muatan = {};
let meta1 = null;
export async function muat(jenis, lapor) { // berkas diunduh sekali; tiap panggilan mendapat salinan tubuhnya sendiri
  const { meta, buf } = await (muatan[jenis] ||= (async () => {
    meta1 ||= fetch('model/tubuh.json').then(r => { if (!r.ok) throw Error('json ' + r.status); return r.json(); });
    const urai = t => Uint8Array.from(atob(JSON.parse(t).glb), c => c.charCodeAt(0)).buffer; // glb dalam base64, supaya tersaji juga lewat tautan bersama
    const ambil = async () => {
      const r = await fetch(BERKAS[jenis]); if (!r.ok) throw Error('mesh ' + r.status); if (!r.body?.getReader) return urai(await r.text());
      const rd = r.body.getReader(), bag = []; let n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; bag.push(value); n += value.length; lapor?.(n); }
      const u = new Uint8Array(n); let o = 0; for (const b of bag) { u.set(b, o); o += b.length; } return urai(new TextDecoder().decode(u));
    };
    const [meta, buf] = await Promise.all([meta1, ambil()]); return { meta, buf };
  })().catch(e => { muatan[jenis] = meta1 = null; throw e; }));
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); return { meta, gltf: await new Promise((ok, no) => L.parse(buf.slice(0), '', ok, no)) };
}

const DASAR = { muscles: [184, 164, 178], bones: [226, 216, 200], connective: [206, 196, 198], shell: [190, 172, 184] };
export const WARNA3D = { a: [188, 22, 26], s: [224, 102, 68], t: [138, 82, 134], pilih: [255, 190, 48] };

// serat otot: derau 3D dibaca di koordinat serat (_serat), jadi garisnya ikut arah otot. Mipmap menjaganya tidak berkedip saat jauh
let derau = null;
function teksturSerat() {
  if (derau) return derau; const n = 32, a = new Uint8Array(n ** 3); let s = 7; for (let i = 0; i < a.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; a[i] = (s >> 16) & 255; }
  derau = new THREE.Data3DTexture(a, n, n, n); Object.assign(derau, { format: THREE.RedFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, unpackAlignment: 1, needsUpdate: true }); return derau;
}
// jauh: untuk panggung, tubuhnya kecil di layar. Serat halus dilewati (lebih ringan) dan warna otot aktif dibuat lebih penuh
// jauh = 2: warna penuh yang sama, tetapi serat halusnya tetap digambar (chip kencang seperti iPhone 15)
function bahanOtot(o, jauh) {
  const m = new THREE.MeshStandardMaterial({ metalness: 0, roughness: .5, ...o }); if (jauh) m.defines = { ...m.defines, JAUH: jauh };
  m.onBeforeCompile = sh => {
    sh.uniforms.uDerau = { value: teksturSerat() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 _serat; varying vec4 vSerat; varying vec3 vAsal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSerat = _serat; vAsal = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nprecision mediump sampler3D; uniform sampler3D uDerau; varying vec4 vSerat; varying vec3 vAsal; float gSerat;').replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 q = vSerat.xyz * 300.0; float ada = step(0.4, abs(q.x) + abs(q.y) + abs(q.z)); // mm
        
        #if defined(JAUH) && JAUH == 1
        float h1 = 0.0, h4 = 0.0;
        #else
        float h1 = texture(uDerau, q / 44.0).r - 0.5, h4 = texture(uDerau, vAsal * 0.45).r - 0.5;
        #endif
        #ifdef JAUH
        const float T = 0.22, W = 0.6;
        #else
        const float T = 0.46, W = 0.88;
        #endif
        float h2 = texture(uDerau, q / 118.0 + 0.37).r - 0.5, h3 = texture(uDerau, q / 390.0 + 0.71).r - 0.5;
        float hidup = smoothstep(0.06, 0.3, max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) - min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b));
        float s = clamp((h1 * 2.0 + h2 * 1.6 + h3 * 1.1) * (0.85 + h4), -1.0, 1.0) * ada; gSerat = s * mix(0.45, 1.0, hidup);
        vec3 c = diffuseColor.rgb, terang = mix(c, vec3(0.95, 0.66, 0.58), T * hidup) + (1.0 - hidup) * 0.10, gelap = c * mix(0.72, 0.36, hidup);
        c = s > 0.0 ? mix(c, terang, s * 1.25) : mix(c, gelap, -s * 1.15);
        c = mix(c, vec3(0.80, 0.68, 0.60) * (1.0 + 0.22 * s) * mix(1.0, 0.96, hidup), vSerat.w * mix(0.55, W, hidup) * ada);
        diffuseColor.rgb = c; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - 0.10 * gSerat, 0.2, 1.0);');
  };
  m.customProgramCacheKey = () => 'serat' + (jauh || 0); return m;
}
// siluet kulit: badan digelembungkan 1,4 cm, satu warna tembus pandang di belakang segalanya
export function siluet(T) {
  const m = new THREE.MeshBasicMaterial({ side: THREE.BackSide, blending: THREE.NoBlending, depthWrite: false });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); mvPosition.xyz += normalize(normalMatrix * objectNormal) * 0.011; gl_Position = projectionMatrix * mvPosition;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor = vec4(vec3(0.62, 0.58, 0.68) * 0.34, 0.34);');
  };
  for (const o of T.mesh) { const s = new THREE.SkinnedMesh(o.geometry, m); s.bind(o.skeleton, o.bindMatrix); s.frustumCulled = false; s.renderOrder = -5; o.parent.add(s); s.position.copy(o.position); s.quaternion.copy(o.quaternion); s.scale.copy(o.scale); }
}

export class Tubuh {
  constructor(meta, gltf, jauh) {
    this.meta = meta; this.akar = gltf.scene; this.mesh = [];
    gltf.scene.traverse(o => { if (o.isSkinnedMesh) this.mesh.push(o); });
    const P = meta.palette; this.data = new Uint8Array(P.width * P.height * 4);
    this.tex = new THREE.DataTexture(this.data, P.width, P.height, THREE.RGBAFormat);
    Object.assign(this.tex, { colorSpace: THREE.SRGBColorSpace, flipY: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.mesh.forEach((m, i) => { m.frustumCulled = false; m.material = bahanOtot({ map: this.tex, roughness: i === 1 ? .62 : .48, alphaTest: this.mesh.length > 1 ? .5 : 0, side: this.mesh.length > 1 ? THREE.FrontSide : THREE.DoubleSide }, jauh); });
    const B = Object.fromEntries(this.mesh[0].skeleton.bones.map(b => [b.name, b]));
    this.J = meta.joints.map(j => ({ ...j, bone: B[j.n], pos: v(j.o), dof: Object.entries(j.d).map(([k, a]) => [k, v(a).normalize()]) }));
    this.ix = Object.fromEntries(this.J.map((j, i) => [j.n, i]));
    for (const j of this.J) { j.pi = j.p == null ? -1 : this.ix[j.p]; j.off = j.pi < 0 ? j.pos.clone() : j.pos.clone().sub(this.J[j.pi].pos); if (j.e) j.ei = this.ix[j.e[0]]; }
    this.S = meta.structures; this.byBase = {}; for (const s of this.S) (this.byBase[s.b] ||= []).push(s);
    this.byId = Object.fromEntries(this.S.map(s => [s.id, s])); this.cell = Object.fromEntries(this.S.map(s => [s.c, s])); for (const [c, atas] of meta.patches) this.cell[c] = this.byId[atas];
    this.wR = this.J.map(Q); this.wP = this.J.map(() => V()); this.q = this.J.map(Q); this.akarP = V();
  }
  // warna(id struktur) -> [r,g,b] atau null; hanya: Set id yang tetap tampak saat mode tembus
  cat(warna, hanya) {
    const P = this.meta.palette;
    const isi = (c, k, tampak, dasar) => { for (let r = 0; r < P.rows; r++) { const f = dasar + (1 - dasar) * r / (P.rows - 1); for (let p = 0; p < P.cellPixels; p++) { const i = (r * P.width + c * P.cellPixels + p) * 4; this.data[i] = k[0] * f; this.data[i + 1] = k[1] * f; this.data[i + 2] = k[2] * f; this.data[i + 3] = tampak ? 255 : 0; } } };
    this.w = {};
    for (const s of this.S) {
      const w = warna?.(s), k = w || s.k || DASAR[s.l], tampak = !hanya || hanya.has(s.id) || s.l === 'bones', dasar = .8; // bayangan bawaan ditipiskan supaya tidak ada garis gelap di antara otot
     
      this.w[s.id] = [w, k, tampak, dasar]; isi(s.c, k, tampak, dasar);
    }
    // tambalan ikut warna otot luarnya sendiri, supaya otot luar tidak tampak aktif padahal yang aktif otot di bawahnya
    for (const [c, atas] of this.meta.patches) { const A = this.w[atas]; isi(c, A[1], A[2], A[3]); }
    this.tex.needsUpdate = true;
  }
  sudut(n, o) { const j = this.J[this.ix[n]], q = Q(); for (const [k, ax] of j.dof) if (o?.[k]) q.multiply(putar(ax, o[k])); return q; }
  fk(i) { // posisi dan rotasi dunia satu sendi dari induknya
    const j = this.J[i]; if (j.pi < 0) { this.wR[i].copy(this.q[i]); this.wP[i].copy(this.akarP).add(j.off); }
    else { this.wR[i].copy(this.wR[j.pi]).multiply(this.q[i]); this.wP[i].copy(j.off).applyQuaternion(this.wR[j.pi]).add(this.wP[j.pi]); }
  }
  dunia(i, R) { this.q[i].copy(this.wR[this.J[i].pi]).invert().multiply(R); this.fk(i); } // tetapkan rotasi dunia
  kaki(sd, o) {
    const I = this.ix, th = I['thigh' + sd], sh = I['shin' + sd], ft = I['foot' + sd], s = sd === '_r' ? -1 : 1; this.fk(th);
    const T = this.wP[th], l1 = this.J[sh].off.length(), l2 = this.J[ft].off.length(), h0 = this.J[sh].dof[0][1]; let d1, d2, h;
    const pol = v(o.kp || [.12, 0, 1]); pol.x *= s;
    if (o.th) { d1 = v(o.th); d1.x *= s; d1.normalize(); h = pol.clone().cross(d1).normalize(); d2 = d1.clone().applyAxisAngle(h, (o.kf || 0) * rad); }
    else {
      let a = o.ball ? null : v(o.a); if (a) a.x *= s; const fp = o.fp || 0, fr = putar(Y, s * (o.fy || 0)).multiply(putar(X, fp));
      if (o.ball) { const b = v(o.ball); b.x *= s; a = b.sub(V(s * .049, -.044, .091).applyQuaternion(fr)); } // tumpuan bantalan jari
      [d1, d2, h] = dua(T, a, l1, l2, pol);
    }
    this.dunia(th, bawa(this.J[sh].off, h0, d1, h)); this.fk(sh); this.dunia(sh, bawa(this.J[ft].off, h0, d2, h)); this.fk(ft);
    this.dunia(ft, o.th && o.fp == null ? this.wR[sh].clone().multiply(putar(X, o.pf || 0)) : putar(Y, s * (o.fy || 0)).multiply(putar(X, o.fp || 0)));
    this.q[I['toes' + sd]].copy(this.sudut('toes' + sd, { extension: o.toe || 0 }));
  }
  lengan(sd, o) {
    const I = this.ix, s = sd === '_r' ? -1 : 1, ua = I['upper_arm' + sd], fa = I['forearm' + sd], ra = I['radius' + sd], hd = I['hand' + sd], sc = I['scapula' + sd], cl = I['clavicle' + sd], sp = I.spine_05;
    const off1 = this.J[fa].off, off2 = this.J[hd].pos.clone().sub(this.J[fa].pos), l1 = off1.length(), l2 = off2.length(), h0 = this.J[fa].dof[0][1], tulang = off1.clone().normalize(), RT = this.wR[sp];
    const pol = v(o.ep || [.3, 0, -1]); pol.x *= s; if (o.tc) pol.applyQuaternion(RT);
    let d1, d2, h, naik = 0; const ry = this.meta.rhythm, F = this.meta.follow[0];
    for (let n = 0; n < 5; n++) {
      const g = { protraction: o.pro || 0, elevation: o.el || 0, upward: naik }; this.q[sc].copy(this.sudut('scapula' + sd, g));
      const pt = V(F.point[0] * -s, F.point[1], F.point[2]), pv = this.J[sc].pos, mv = pt.clone().sub(pv).applyQuaternion(this.q[sc]).add(pv), or = this.J[cl].pos;
      this.q[cl].setFromUnitVectors(pt.clone().sub(or).normalize(), mv.sub(or).normalize()); this.fk(cl); this.fk(sc); this.fk(ua);
      const S = this.wP[ua];
      if (o.u) { d1 = v(o.u); d1.x *= s; if (o.tc) d1.applyQuaternion(RT); d1.normalize(); h = pol.clone().cross(d1).normalize(); d2 = d1.clone().applyAxisAngle(h, (o.f || 0) * rad); }
      else { let t; if (o.W) { t = v(o.W); t.x *= s; } else { t = v(o.w); t.x *= s; if (o.tc) t.applyQuaternion(RT); t.add(S); } [d1, d2, h] = dua(S, t, l1, l2, pol); }
      const dl = d1.clone().applyQuaternion(RT.clone().invert()), cl2 = (a, b, c) => Math.min(c, Math.max(b, a)), ang = Math.acos(cl2(tulang.dot(dl), -1, 1)) / rad, blk = Math.asin(cl2(-dl.z, 0, 1)) / rad, r = d => cl2((d - ry.from) * ry.share, 0, ry.limit);
      naik = r(ang) - 2 * r(blk);
    }
    this.dunia(ua, bawa(off1, h0, d1, h)); this.fk(fa); this.dunia(fa, bawa(off2, h0, d2, h));
    // pronasi dicari supaya garis buku jari sejajar pegangan
    const ga = v(o.ga || [0, 0, 1]); ga.x *= s; if (o.tc) ga.applyQuaternion(RT); const kn0 = this.J[I['index_01' + sd]].pos.clone().sub(this.J[I['little_01' + sd]].pos).normalize();
    const ax = this.J[ra].dof[0][1]; let best = -9, ba = 0; const nilai = a => kn0.clone().applyQuaternion(putar(ax, a)).applyQuaternion(this.wR[fa]).dot(ga);
    if (o.pr != null) ba = o.pr; else { for (let a = -170; a <= 10; a += 6) { const k = nilai(a); if (k > best) { best = k; ba = a; } } for (let d = 3; d > .2; d /= 2) for (const a of [ba - d, ba + d]) if (a >= -170 && a <= 10 && nilai(a) > best) { best = nilai(a); ba = a; } }
    this.q[ra].copy(putar(ax, ba)); this.fk(ra); this.q[hd].copy(this.sudut('hand' + sd, { flexion: o.hx || 0, deviation: o.hd || 0 })); this.fk(hd);
    if (o.tapak) { const jr = v(o.tapak); jr.x *= s; this.dunia(hd, bawa(this.J[I['middle_01' + sd]].off, kn0, jr, ga)); } // jari menunjuk ke arah tetap, telapak menghadap lantai
    const g = o.g ?? 1;
    for (const [n, a] of Object.entries(this.meta.fist)) this.q[I[n.slice(0, -2) + sd]].copy(this.sudut(n.slice(0, -2) + sd, { flexion: a * g + (o.tapak ? 0 : 12) * (1 - g) }));
    for (const [n, a] of Object.entries(this.meta.thumb)) this.q[I[n.slice(0, -2) + sd]].copy(this.sudut(n.slice(0, -2) + sd, Object.fromEntries(Object.entries(a).map(([k, x]) => [k, x * g]))));
  }
  // p: h pinggul [y,z], t condong, sp lengkung punggung, nk leher, kaki & lengan (R/L menimpa)
  pose(p) {
    const I = this.ix; for (const q of this.q) q.identity();
    const R0 = putar(Y, p.yaw || 0).multiply(putar(X, p.t || 0)); this.q[0].copy(R0); this.akarP.set(0, p.h[0], p.h[1]).sub(V(0, .751, .079).applyQuaternion(R0));
    for (let i = 1; i <= 5; i++) this.q[I['spine_0' + i]].copy(this.sudut('spine_0' + i, { flexion: (p.sp || 0) / 5, rotation: (p.rot || 0) / 5 }));
    for (const n of ['neck_01', 'neck_02', 'head']) this.q[I[n]].copy(this.sudut(n, { flexion: (p.nk || 0) / 3 }));
    for (const n of ['root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'spine_04', 'spine_05']) this.fk(I[n]);
    for (const [sd, k] of [['_r', 'R'], ['_l', 'L']]) { this.kaki(sd, { ...p, ...p[k] }); this.lengan(sd, { ...p, ...p[k] }); }
    const id = Q(); this.J.forEach((j, i) => { if (j.e) this.q[i].slerpQuaternions(id, this.q[j.ei], j.e[1]); });
    this.J.forEach((j, i) => { this.fk(i); j.bone.quaternion.copy(this.q[i]); if (j.pi < 0) j.bone.position.copy(this.wP[i]); });
  }
  diam() { this.pose({ h: [.826, 0], t: 0, a: [.1, .057, 0], fy: 6, w: [.075, -.44, .03], ep: [.2, 0, -1], ga: [1, 0, .15], g: .15 }); }
  titik(n) { return this.wP[this.ix[n]]; }
  genggam(sd) { const a = V(); for (const n of ['index_02', 'middle_02', 'ring_02', 'little_02', 'thumb_03', 'middle_01', 'ring_01']) a.add(this.titik(n + sd)); return a.multiplyScalar(1 / 7); } // pusat genggaman
}
function dua(S, t, l1, l2, pol) { // dua ruas ke satu titik
  const d = t.clone().sub(S), L = Math.min(d.length(), (l1 + l2) * .9995); d.normalize(); const h = pol.clone().cross(d).normalize(), tg = d.clone().cross(h); // tegak lurus ke arah siku/lutut
  if (tg.dot(pol) < 0) tg.negate();
  const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), s = Math.sqrt(Math.max(0, 1 - c * c)), d1 = d.clone().multiplyScalar(c).addScaledVector(tg, s);
  return [d1, d.clone().multiplyScalar(L).addScaledVector(d1, -l1).normalize(), h];
}
// payudara (glandula mammaria dan lemak) sebagai lapisan tembus pandang di atas m. pectoralis, ikut tulang rusuk
export function lapisDada(T) {
  const g = new THREE.SphereGeometry(1, 40, 28), P = g.attributes.position, S5 = T.J[T.ix.spine_05].pos, bone = T.J[T.ix.spine_05].bone;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const at = Math.max(0, y); P.setXYZ(i, x * .0530, y * (y > 0 ? .066 : .050), z * .050 * (1 - .42 * at) - .012 * at); } // atas landai, bawah membulat
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: '#d9c3cb', roughness: .42, transparent: true, depthWrite: false });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float tepi = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); diffuseColor.a = mix(0.20, 0.62, tepi * tepi); #include <opaque_fragment>'.replace('; #include', ';\n#include')); };
  T.dada = [-1, 1].map(s => { const b = new THREE.Mesh(g, m); b.position.set(s * .061 - S5.x, 1.078 - S5.y, .171 - S5.z); b.rotation.set(-.10, s * .26, 0); b.renderOrder = 6; bone.add(b); return b; });
}
export { THREE, V };
// sudut sendi hasil pose (derajat), untuk memeriksa batas gerak: turunan gradien sederhana atas komposisi sumbu
Tubuh.prototype.sudutDari = function (i) {
  const j = this.J[i], T = this.q[i], n = j.dof.length, buat = a => { const q = Q(); j.dof.forEach(([, ax], k) => q.multiply(putar(ax, a[k]))); return q; }, jarak = a => 1 - Math.abs(buat(a).dot(T));
  let best = null; for (const s of n > 3 ? [[0, 0, 0, 0], [0, 90, 0, 0], [0, 0, 90, 0], [0, 45, 45, 0], [0, -45, 0, 0]] : [Array(n).fill(0), Array(n).fill(60), Array(n).fill(-60)]) { let a = [...s], h = 32, d = jarak(a); while (h > .2) { let maju = false; for (let k = n > 3 ? 1 : 0; k < n; k++) for (const u of [h, -h]) { const b = [...a]; b[k] += u; const e = jarak(b); if (e < d - 1e-10) { a = b; d = e; maju = true; } } if (!maju) h /= 2; } if (!best || d < best.d - 1e-6) best = { a, d }; }
  return Object.fromEntries(j.dof.map(([k], m) => [k, best.a[m]]));
};
