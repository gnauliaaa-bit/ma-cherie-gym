/* Hanya untuk versi yang dipasang di HP: pemasangan, mode tanpa internet, pembaruan, dan cadangan catatan. */
window.MANDIRI = (() => {
  const pasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let tawaran = null, unduh = '', mulai = Date.now(), muat = false; addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaran = e; });
  const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, baca = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const tgl = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const setUnduh = s => { unduh = s; const n = document.getElementById('unduh'); if (n) n.textContent = s; };

  if ('serviceWorker' in navigator) addEventListener('load', async () => {
    try {
      const r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); const lama = !!navigator.serviceWorker.controller;
      // versi baru dipakai begitu sampul terbuka; di tengah latihan ditunda sampai aplikasi dibuka lagi
      const pakai = w => { if (lama && Date.now() - mulai < 15000 && (!location.hash || location.hash === '#awal')) { muat = true; w.postMessage('pakai'); } };
      if (r.waiting) pakai(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => w.state === 'installed' && pakai(w)); });
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (muat) { muat = false; location.reload(); } });
      navigator.serviceWorker.addEventListener('message', e => { const { ada, semua, gagal } = e.data || {}; if (semua) setUnduh(ada === semua ? 'Siap dipakai tanpa internet' : gagal ? 'Sebagian belum terunduh, dilanjutkan saat dibuka lagi' : `Mengunduh untuk dipakai tanpa internet, ${Math.round(ada / semua * 100)}%`); });
      const w = (await navigator.serviceWorker.ready).active; setTimeout(() => w.postMessage('lengkapi'), 6000);
    } catch (e) { console.error(e); setUnduh('Mode tanpa internet tidak tersedia di browser ini'); }
  });
  navigator.storage?.persist?.().catch(() => {}); // minta browser tidak menghapus catatan

  async function cadangkan() {
    const isi = JSON.stringify({ aplikasi: 'ma-cherie-gym', versi: 1, dibuat: new Date().toISOString(), ...GYM.data() }), d = new Date(), nama = `ma-cherie-gym-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`, f = new File([isi], nama, { type: 'application/json' });
    try {
      if (ios && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
      else { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); }
      simpan('gym-cadangan', Date.now()); document.querySelector('dialog')?.close(); GYM.toast('Cadangan dibuat. Simpan di tempat yang aman.');
    } catch (e) { if (e.name !== 'AbortError') { document.querySelector('dialog')?.close(); GYM.toast('Cadangan gagal dibuat. Coba lagi.'); } }
  }
  function pulihkan() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.id = 'berkas-cadangan'; i.hidden = true; document.body.append(i);
    i.onchange = async () => {
      let p = 'Berkas itu bukan cadangan Ma Chérie Gym.';
      try { const o = JSON.parse(await i.files[0].text()); if (o.aplikasi === 'ma-cherie-gym') { const { n, j } = GYM.pulih(o); p = n || j ? `${n} latihan dipulihkan${j ? ', termasuk jadwalnya' : ''}.` : 'Semua isi cadangan sudah ada di sini.'; } } catch {}
      i.remove(); document.querySelector('dialog')?.close(); GYM.toast(p);
    }; i.click();
  }
  const caraPasang = () => GYM.buka('Pasang di Layar Utama', (ios ? `<ol class="steps"><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b>, kotak dengan panah ke atas.</li><li>Gulir, lalu pilih <b>Tambahkan ke Layar Utama</b>.</li><li>Ketuk <b>Tambah</b>, lalu buka dari ikon hamsternya.</li></ol>` : `<ol class="steps"><li>Buka menu browser, tiga titik di kanan atas.</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li><li>Buka dari ikon hamsternya.</li></ol>`) + '<p class="mut" style="margin-top:20px">Pasang dulu sebelum mulai mencatat. Catatan yang dibuat di browser tidak ikut pindah ke aplikasi.</p>');
  const aksi = { cadangkan, pulihkan, async pasang() { if (tawaran) { const t = tawaran; tawaran = null; t.prompt(); await t.userChoice.catch(() => {}); } else caraPasang(); } };
  document.addEventListener('click', e => { const b = e.target.closest('[data-m1]'); if (b) aksi[b.dataset.m1]?.(); });
  return {
    pengaturan() { const c = +baca('gym-cadangan'); return `<div class="cdg"><button class="pil" data-m1="cadangkan">Cadangkan</button><button class="pil" data-m1="pulihkan">Pulihkan</button></div><p class="mut" style="font-size:14px;margin-top:10px">Catatan hanya ada di HP ini. ${c ? `Terakhir dicadangkan ${tgl(c)}.` : 'Cadangkan sesekali, misalnya tiap bulan, lalu simpan berkasnya.'}</p><p class="mut" id="unduh" style="font-size:14px;margin-top:6px">${unduh}</p>`; },
    sampul: () => pasang() ? '' : '<button class="lnk pasang" data-m1="pasang">Pasang di Layar Utama</button>',
    // warna bilah status mengikuti halaman
    rute(h) { const m = document.querySelector('meta[name=theme-color]'), w = h === 'awal' ? '#1b1015' : getComputedStyle(document.body).backgroundColor; if (m && m.content !== w) m.content = w; }
  };
})();
