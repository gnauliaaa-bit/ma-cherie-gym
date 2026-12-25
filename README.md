# Ma Chérie Gym

Jadwal gym untuk HP: catatan beban per set, timer istirahat, 26 gerakan yang diperagakan model otot 3D, atlas otot, dan pelatih suara berbahasa Indonesia. Bisa dipasang di Layar Utama dan dipakai tanpa internet.

Catatan latihan hanya tersimpan di perangkat pemakainya. Tidak ada server, akun, atau pelacak.

## Mengubah isi

Situs ini statis, tanpa langkah build. Setelah mengganti berkas apa pun, perbarui daftar untuk mode tanpa internet:

```bash
node alat/buat-sw.mjs
```

| Berkas | Isi |
| --- | --- |
| `latihan.js` | Gerakan, program, dan alasan ilmiahnya |
| `app.js`, `gaya.css` | Halaman dan tampilan |
| `aplikasi.js` | Pemasangan, mode tanpa internet, cadangan |
| `suara.js`, `rekaman/` | Pelatih suara |
| `panggung.js`, `gerak3d.js`, `tubuh3d.js` | Model 3D dan gerakannya |
| `sampul.js` | Animasi sampul |

## Sumber

- Model tubuh: human-muscle-rig © 2026 Robin Neubauer, CC BY 4.0, diadaptasi dari BodyParts3D © The Database Center for Life Science. Rinciannya di `model/NOTICE.md`.
- Suara: suara buatan komputer dari Supertonic 3, Supertone Inc., OpenRAIL-M.
- Huruf: Bodoni Moda dan Manrope, SIL Open Font License 1.1.
- three.js, MIT.

## Bras de Fer

Versi untuk laki-laki ada di folder [`bras-de-fer/`](bras-de-fer/README.md): kalistenik harian dengan gym dua kali seminggu. Folder itu berdiri sendiri. Catatan, simpanan luring, dan berkasnya terpisah dari aplikasi ini.
