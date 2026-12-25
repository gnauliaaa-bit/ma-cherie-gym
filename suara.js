/* Pelatih suara. Rekaman ada di rekaman/*.mp3 (satu berkas per gerakan, plus umum.mp3); rekaman/indeks.json mencatat
   awal dan lama tiap kalimat. Kunci ditulis "berkas:kalimat", misalnya "umum:set-1-3" atau "goblet-squat:g0". */
const Suara = (() => {
  let ac = null, idx = null, sumber = null, giliran = 0, nyala = true; const simpanan = new Map();
  try { nyala = localStorage.getItem('gym-suara') !== '0'; } catch {}
  const indeks = () => idx ||= fetch('rekaman/indeks.json').then(r => r.ok ? r.json() : Promise.reject(Error('indeks'))).catch(e => { idx = null; throw e; });
  // harus dipanggil dari ketukan; sesi "transient" membuat musik dikecilkan sebentar, bukan dihentikan (iPhone)
  function buka() { try { if (navigator.audioSession && navigator.audioSession.type !== 'transient') navigator.audioSession.type = 'transient'; ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {} return ac; }
  function ambil(b) {
    if (simpanan.has(b)) { const v = simpanan.get(b); simpanan.delete(b); simpanan.set(b, v); return v; }
    const v = fetch(`rekaman/${b}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error(b))).then(d => ac.decodeAudioData(d)); v.catch(() => simpanan.delete(b)); simpanan.set(b, v);
    for (const k of simpanan.keys()) { if (simpanan.size <= 5) break; if (k !== 'umum') simpanan.delete(k); } return v;
  }
  const siapkan = (...b) => { if (ac && nyala) for (const k of b) if (k) ambil(k).catch(() => {}); };
  function henti() { giliran++; const s = sumber; sumber = null; if (s) try { s.onended = null; s.stop(); s.lanjut(); } catch {} }
  async function bilang(kunci, { paksa, saat } = {}) {
    if (!nyala && !paksa) return false; henti(); const g = giliran; if (!ac) return false;
    try {
      if (ac.state !== 'running') { ac.resume(); await new Promise(r => setTimeout(r, 250)); if (ac.state !== 'running' || g !== giliran) return false; }
      const I = await indeks();
      // kalimat yang bersambung dalam satu rekaman diputar sekali jalan, supaya jeda dan nadanya tetap alami
      const L = []; for (const k of kunci) { const [b, n] = k.split(':'), t = I[b]?.[n]; if (!t) continue; const l = L.at(-1); if (l && l.b === b && Math.abs(l.a + l.d - t[0]) < .02) { l.k.push([k, l.d]); l.d += t[1]; } else L.push({ b, a: t[0], d: t[1], k: [[k, 0]] }); }
      for (const l of L) {
        const d = await ambil(l.b); if (g !== giliran) return false; const T = l.k.map(([k, w]) => w ? setTimeout(() => g === giliran && saat?.(k), w * 1000) : void saat?.(k));
        await new Promise(ok => { const s = ac.createBufferSource(); s.buffer = d; s.connect(ac.destination); s.lanjut = ok; s.onended = ok; sumber = s; s.start(0, Math.max(0, l.a - .02), l.d + .04); }); T.forEach(clearTimeout); if (g !== giliran) return false;
        await new Promise(r => setTimeout(r, 160)); if (g !== giliran) return false;
      }
      sumber = null; return true;
    } catch (e) { console.error(e); return false; }
  }
  return { buka, bilang, henti, siapkan, get nyala() { return nyala; }, atur(v) { nyala = v; try { localStorage.setItem('gym-suara', v ? '1' : '0'); } catch {} if (!v) henti(); }, get konteks() { return ac; } };
})();
