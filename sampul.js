// Sampul hidup: foto hamster dipisah jadi dua lapis (latar dan hamster), lalu lapis hamster ditarik lewat jaring titik.
// Semua koordinat di bawah memakai piksel foto 1099 x 1988.
const W = 1099, H = 1988, Y0 = 980, Y1 = 1760, NX = 56, NY = 40;
const jepit = (a, b, c) => Math.min(c, Math.max(b, a)), halus = (a, b, x) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const VS = `attribute vec2 p;attribute vec2 q;varying vec2 u;varying vec2 l;void main(){u=q;l=p;gl_Position=vec4(p.x/${W}.*2.-1.,1.-p.y/${H}.*2.,0,1);}`;
// tepi foto memudar ke warna latar halaman, sama dengan versi gambar diamnya
const PUDAR = `precision mediump float;varying vec2 u;varying vec2 l;uniform sampler2D g;uniform float t;uniform float lebar;float pudar(){vec2 s=l/vec2(${W}.,${H}.);return lebar>.5?smoothstep(0.,.3,s.x):smoothstep(0.,.09,s.y)*(1.-smoothstep(.86,1.,s.y));}`;
const FL = PUDAR + `void main(){vec2 s=u;float jauh=1.-smoothstep(.35,.82,s.y);s.x+=(sin(t*.42)*.0085+sin(t*.23)*.004)*jauh;s.y+=sin(t*.31)*.0022*jauh;s=(s-.5)*.985+.5;vec3 c=texture2D(g,s).rgb;
float a=exp(-pow((u.x*.55+u.y-.34-.1*sin(t*.27))*3.4,2.));c+=c*a*(.55+.25*sin(t*.6))*vec3(1.25,.92,1.02);c+=vec3(.055,.018,.03)*a*(.7+.3*sin(t*.8));float f=pudar();gl_FragColor=vec4(c*f,f);}`;
const FH = PUDAR + `void main(){vec4 c=texture2D(g,u);c.rgb*=1.+.05*sin(t*.6);float f=pudar();gl_FragColor=vec4(c.rgb*c.a*f,c.a*f);}`;
const VD = `attribute vec4 d;uniform float t;uniform float r;varying float k;void main(){float h=fract(d.y-t*d.w*.022);vec2 p=vec2(d.x+sin(t*d.w*.5+d.z*40.)*.035,h);k=(.35+.65*sin(t*d.w*1.3+d.z*20.))*smoothstep(0.,.12,h)*(1.-smoothstep(.78,.92,h));gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);gl_PointSize=(3.+d.z*8.)*r;}`;
const FD = `precision mediump float;varying float k;void main(){float a=1.-smoothstep(0.,1.,length(gl_PointCoord-.5)*2.);a*=a*max(k,0.)*.42;gl_FragColor=vec4(vec3(1.,.84,.87)*a,0.);}`;

const gambar = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = s; });

/* Gerak tubuh. d: dalamnya jongkok 0-1, s: ayunan piringan, n: napas, t: waktu (detik) */
function tarik(x, y, o) {
  const { d, s, n, t, k } = o; let dx = 0, dy = 0;
  const samping = Math.max(halus(420, 385, x), halus(728, 768, x)) * (y < 1535 ? 1 : 0), badan = halus(1712, 1440, y), ikut = samping > badan ? samping : badan;
  dy += d * 62 * ikut; // turun, kaki tetap di lantai
  if (y > 1380 && x < 800) { const b = Math.sin(jepit((y - 1400) / 320, 0, 1) * Math.PI); dx += (x - 595) * .085 * d * b; } // paha melebar saat jongkok
  const jarak = (x - 580) / 480; if (y < 1535) dy += s * 15 * jarak * jarak * halus(.25, .6, Math.abs(jarak)); // batang melentur, piringan berayun
  if (y > 1200 && y < 1480 && x > 380 && x < 760) { const b = Math.sin((y - 1200) / 280 * Math.PI); dx += (x - 575) * .018 * n * b; dy -= 3 * n * b; } // dada mengembang
  const kp = halus(1290, 1190, y) * halus(338, 385, x) * halus(742, 690, x); // kepala mengangguk dan miring pelan
  if (kp > 0) { const a = (Math.sin(t * .9) * .012 + d * .035 - n * .008) * kp, X = x - 575, Y = y - 1262; dx += -Y * a; dy += X * a - 3.5 * n * kp; }
  const pt = halus(58, 18, Math.hypot(x - 700, y - 1150)); if (pt > 0) { const a = pt * (Math.sin(t * 3.1) * .1 + Math.sin(t * 5.3) * .05 - o.v * .5); dx += -(y - 1128) * a; dy += (x - 664) * a; } // pita
  const hd = halus(44, 8, Math.hypot(x - 392, y - 1203)); if (hd > 0) { dx += hd * k * 3.2; dy += hd * k * -2.4; } // hidung mengendus
  if (x > 772 && y > 1560) { const e = (x - 772) / 327; dy += Math.pow(e, 1.35) * (Math.sin(t * 1.5 - e * 2.6) * 24 - 12) - o.v * 26 * e * e; } // ekor
  return [dx, dy];
}

export async function hidupkan(foto) {
  const c = document.createElement('canvas'); c.className = 'foto hidup'; c.setAttribute('aria-hidden', 'true');
  const g = c.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!g) return null;
  const [latar, hamster] = await Promise.all(['latar', 'hamster'].map(k => gambar(`gambar/sampul-${k}.webp`))); if (!foto.isConnected) { g.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
  const prog = (v, f, a) => { const p = g.createProgram(); [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); }); a.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p) || 'shader'); const u = {}; for (const n of ['t', 'lebar', 'r']) u[n] = g.getUniformLocation(p, n); return { p, u }; };
  const PL = prog(VS, FL, ['p', 'q']), PH = prog(VS, FH, ['p', 'q']), PD = prog(VD, FD, ['d']);
  const tex = i => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); return x; };
  const TL = tex(latar), TH = tex(hamster), buf = (d, m) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, m || g.STATIC_DRAW); return b; };
  const kotak = buf(new Float32Array([0, 0, 0, 0, W, 0, 1, 0, 0, H, 0, 1, W, H, 1, 1]));
  // jaring titik hamster
  const n = (NX + 1) * (NY + 1), asal = new Float32Array(n * 2), V = new Float32Array(n * 4), I = []; let i = 0;
  for (let b = 0; b <= NY; b++) for (let a = 0; a <= NX; a++, i++) { const x = a / NX * W, y = Y0 + b / NY * (Y1 - Y0); asal[i * 2] = x; asal[i * 2 + 1] = y; V[i * 4 + 2] = a / NX; V[i * 4 + 3] = b / NY; if (a < NX && b < NY) { const q = i, w = NX + 1; I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } }
  const BV = buf(V, g.DYNAMIC_DRAW), BI = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, BI); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW);
  const ND = 34, D = new Float32Array(ND * 4); for (let k = 0; k < ND; k++) D.set([(k * .618) % 1, (k * .381 + .13) % 1, (k * .73) % 1, .6 + (k * .29) % 1], k * 4); const BD = buf(D);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
  const lebar = matchMedia('(min-width:700px) and (min-aspect-ratio:9/10)'); let skala = 1;
  const ukur = () => { const r = Math.min(2, devicePixelRatio || 1), w = Math.min(1100, Math.round(foto.clientWidth * r)), h = Math.round(w * H / W); if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } skala = w / 400; };
  // irama: jongkok 1,5 dtk, tahan sebentar, berdiri 1 dtk, lalu bernapas. Ketuk hamsternya untuk satu repetisi tambahan
  const st = { fase: 0, d: 0, s: 0, vs: 0, v: 0, pd: 0 }; let raf = 0, lalu = 0, t = 0, mulai = 1.1;
  const dalam = q => q < 1.5 ? halus(0, 1.5, q) : q < 1.85 ? 1 : q < 2.75 ? 1 - halus(1.85, 2.75, q) : 0;
  const isi = dt => {
    t += dt; const q = t - mulai; if (q > 5.6) mulai = t; st.d = q > 0 ? dalam(q) : 0; const v = dt ? (st.d - st.pd) / dt : 0, a = dt ? (v - st.v) / dt : 0; st.v += (v - st.v) * Math.min(1, dt * 14); st.pd = st.d;
    // pegas untuk ayunan piringan
    st.vs += (-95 * st.s - 5.2 * st.vs - jepit(a, -14, 14) * 5) * dt; st.s = jepit(st.s + st.vs * dt, -1.3, 1.3);
    const o = { d: st.d, s: st.s, n: Math.sin(t * 2.1) * .5 + .5, t, v: st.v * .35, k: Math.max(0, Math.sin(t * .8)) * Math.sin(t * 17) }, m = Math.min(1, t / 1.2);
    for (let i = 0; i < n; i++) { const x = asal[i * 2], y = asal[i * 2 + 1], [dx, dy] = tarik(x, y, o); V[i * 4] = x + dx * m; V[i * 4 + 1] = y + dy * m; }
  };
  const lukis = () => {
    g.viewport(0, 0, c.width, c.height); g.clear(g.COLOR_BUFFER_BIT); const L = lebar.matches ? 1 : 0;
    const pasang = (P, b, T) => { g.useProgram(P.p); g.bindTexture(g.TEXTURE_2D, T); g.uniform1f(P.u.t, t); g.uniform1f(P.u.lebar, L); g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.vertexAttribPointer(0, 2, g.FLOAT, false, 16, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 16, 8); };
    pasang(PL, kotak, TL); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    pasang(PH, BV, TH); g.bufferSubData(g.ARRAY_BUFFER, 0, V); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, BI); g.drawElements(g.TRIANGLES, I.length, g.UNSIGNED_SHORT, 0);
    g.useProgram(PD.p); g.uniform1f(PD.u.t, t); g.uniform1f(PD.u.r, skala); g.bindBuffer(g.ARRAY_BUFFER, BD); g.disableVertexAttribArray(1); g.vertexAttribPointer(0, 4, g.FLOAT, false, 16, 0); g.drawArrays(g.POINTS, 0, ND);
  };
  const tutup = () => { cancelAnimationFrame(raf); ro.disconnect(); g.getExtension('WEBGL_lose_context')?.loseContext(); c.remove(); };
  const putar = ts => { if (!c.isConnected) return tutup(); raf = requestAnimationFrame(putar); const dt = Math.min(.05, (ts - (lalu || ts)) / 1000); lalu = ts; if (document.hidden) return; isi(dt); lukis(); };
  const ro = new ResizeObserver(ukur); ro.observe(foto); ukur(); isi(0); lukis(); foto.after(c); foto.classList.add('ganti');
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (c.isConnected) { foto.classList.remove('ganti'); cancelAnimationFrame(raf); c.remove(); } });
  raf = requestAnimationFrame(putar);
  return { sekali() { const q = t - mulai; if (q < 0 || q > 2.6) mulai = t; }, maju(s) { cancelAnimationFrame(raf); for (let k = 0; k < s * 60; k++) isi(1 / 60); lukis(); } };
}
