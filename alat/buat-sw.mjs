// Membuat ulang sw.js dari sw.contoh.js: daftar semua berkas beserta sidiknya, supaya HP hanya mengunduh yang berubah.
// Jalankan setiap kali ada berkas yang diganti:  node alat/buat-sw.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join, relative } from 'node:path'; import { fileURLToPath } from 'node:url';
const akar = fileURLToPath(new URL('..', import.meta.url)), lewati = /^(\.|alat\/|bras-de-fer\/|sw\.js|README\.md|LICENSE|.*\.md$)/, D = {};
const jalan = d => { for (const n of readdirSync(d).sort()) { const p = join(d, n), r = relative(akar, p).replaceAll('\\', '/'); if (n.startsWith('.') || lewati.test(r)) continue; if (statSync(p).isDirectory()) jalan(p); else D[r] = createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 10); } };
jalan(akar); const inti = Object.keys(D).filter(p => /^[^/]+\.(html|js|css|webmanifest)$|^huruf\/|^gambar\/sampul|^lib\/|^ikon\/ikon-(180|192)/.test(p));
writeFileSync(join(akar, 'sw.js'), readFileSync(join(akar, 'alat/sw.contoh.js'), 'utf8').replace('__DAFTAR__', JSON.stringify(D)).replace('__INTI__', JSON.stringify(inti)));
console.log(Object.keys(D).length, 'berkas,', inti.length, 'inti');
