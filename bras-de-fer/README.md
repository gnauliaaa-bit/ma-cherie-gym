# Bras de Fer

"Lengan besi", atau adu panco. Pasangan Ma Chérie Gym untuk laki-laki. Kalistenik jadi menu harian, gym dua kali seminggu.

- 56 gerakan yang diperagakan model otot 3D bertubuh pria: 30 kalistenik, 26 alat gym.
- Tangga gerakan: kalau semua set mencapai batas atas, aplikasi menawarkan gerakan yang setingkat lebih sulit.
- Hitungan detik untuk gerakan diam seperti handstand, L-sit, dan hollow hold.
- Jadwal dan progres membedakan hari kalistenik (kuningan) dan hari gym (biru baja).
- Lima program: kalistenik harian dan gym 2×, mulai dari dasar, lanjut, serta gym saja 3 atau 4 hari.

Catatan latihan hanya tersimpan di perangkat pemakainya.

## Mengubah isi

Situs ini statis, tanpa langkah build. Setelah mengganti berkas apa pun di folder ini:

```bash
node bras-de-fer/alat/buat-sw.mjs
```

| Berkas | Isi |
| --- | --- |
| `latihan.js` | Gerakan, tangga (`TANGGA`), program (`PROGRAM`), dan alasan ilmiahnya |
| `otot.js` | Peran otot tiap gerakan |
| `gerak3d.js` | Pose dan alat 3D tiap gerakan |
| `gambar/`, `rekaman/` | Gambar diam dan suara. Teks yang berubah di `latihan.js` perlu rekaman baru |
| `alat/artifact.html` | Halaman utama untuk versi artifact Claude, tanpa pemasangan dan mode luring |

## Sumber

- Model tubuh: human-muscle-rig © 2026 Robin Neubauer, CC BY 4.0, diadaptasi dari BodyParts3D © The Database Center for Life Science. Perubahannya di `model/NOTICE.md`.
- Suara: suara buatan komputer dari Supertonic 3, Supertone Inc., OpenRAIL-M.
- Huruf: Big Shoulders Display dan Manrope, SIL Open Font License 1.1.
- three.js, MIT.
