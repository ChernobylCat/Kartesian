# Desain landing page

Catatan arah desain landing page (`/` berbahasa Inggris dan `/id/` berbahasa Indonesia) dan
halaman 404. Baca ini sebelum mengubah tampilannya supaya keputusan berikutnya tetap konsisten.
Versi sebelumnya ("satu proses cetak", dengan aset Recraft) ada di riwayat git pada commit
`4a544e7`.

## Brief

- **Subjek:** Kartesian, editor cetak koordinat di browser untuk formulir pracetak.
- **Pengunjung:** staf administrasi sekolah, koperasi, kantor desa, dan usaha kecil yang mencetak
  data ke kwitansi, slip, atau formulir yang sudah tercetak.
- **Tugas halaman:** pengunjung mencoba idenya di layar pertama, lalu membuka editor. Tidak ada
  akun, jadi "Buka editor" adalah satu-satunya konversi.
- **Permintaan:** gaya Kookamori Print, produk terlihat sejak awal, lebih ringkas, dan memakai
  pustaka ikon.
- **Batasan:** Next.js static export, CSP `'self'` (font dan gambar di-host sendiri), semua isi
  `out/` masuk precache service worker (hapus aset yang tidak dipakai), dua bahasa.

## Konsep

Dua tinta. **Formulir selalu merah, data selalu hitam**, persis seperti cara kerja Kartesian:
formulirnya sudah tercetak, dan yang dicetak hanya datanya. Aturan ini berlaku di kwitansi hero,
tiga langkah, dan tabel fitur.

Ikon mengikuti aturan yang sama. Setiap ikon Phosphor _duotone_ punya dua lapisan; lapisan
belakangnya dicetak merah dan sedikit meleset, lalu masuk register saat di-hover.

## Kwitansi "Garis"

Kwitansinya sengaja lebih tenang daripada halamannya: tanpa bingkai, satu garis tebal di bawah
judul, garis tipis di bawah tiap baris, dan ruang kosong. Judulnya Archivo biasa, labelnya Space
Grotesk dengan huruf kecil. Nominal dicetak paling besar, tanpa kotak.

Dipilih dari tiga varian. Dua lainnya, "Kisi" dan "Blok", hanya ada sebagai draft.

Deteksi kolom otomatis di editor menemukan tiga kolom di PDF kwitansi ini, dalam kedua bahasa:
"Diterima dari", "Uang sejumlah", dan "Untuk pembayaran". Nomor, jumlah, tanggal, centang, dan QR
harus ditandai manual. Langkah 2 dan tangkapan editor menampilkan semua kolom karena posisinya
ditulis di kode, bukan hasil deteksi.

## Sistem visual

| Peran  | Nilai     | Dipakai untuk                                                  |
| ------ | --------- | -------------------------------------------------------------- |
| paper  | `#f7f6f2` | latar, dengan titik raster 4 px                                |
| panel  | `#ffffff` | kertas dan kontrol                                             |
| ink    | `#111113` | teks, garis, data, blok Privasi                                |
| red    | `#e10600` | formulir, tombol utama, blok Editor, footer                    |
| signal | `#ffc800` | label kecil di atas hitam, penanda editor, kolom yang ditandai |

Halaman ini **hanya punya mode terang**, karena gaya cetak ini tidak punya mode gelap. Editor
tetap punya mode terang dan gelap, dan warnanya tetap biru.

**Huruf** (semuanya OFL, di `assets/landing/fonts`): Big Shoulders Display 800 untuk judul keras,
Archivo kapital untuk judul bagian dan wordmark, Space Grotesk untuk teks, dan JetBrains Mono
untuk label, tombol, dan data yang dicetak.

**Bentuk:** sudut siku, garis 2 px, bayangan pelat tanpa blur. Tombol utama dipotong 45° di sudut
kanan atas. Satu baris judul yang diberi warna, satu stempel per layar.

**Ikon di tombol:** hanya panah. Ikon lain berdiri di samping teks, bukan di dalam tombol.

## Komposisi

| Bagian     | Isi                                                                                      |
| ---------- | ---------------------------------------------------------------------------------------- |
| Hero       | Judul dan CTA, di samping kwitansi yang bisa diisi: nama, nominal, offset, centang, kode |
| 01 Langkah | Kwitansi yang sama dalam tiga keadaan: kosong, ditandai, tercetak                        |
| 02 Editor  | Tangkapan editor asli dengan empat penanda ikon dan penjelasannya                        |
| 03 Fitur   | Lima fitur yang diperagakan, lalu delapan baris spesifikasi                              |
| 04 Privasi | Pernyataan privasi, CTA kedua, dan empat fakta                                           |
| Footer     | Lisensi, tautan, wordmark, kredit ikon dan huruf                                         |
| 404        | "404" dan ikon printer raksasa yang pelatnya meleset                                     |

Di 640 sampai 899 px setiap langkah menjadi satu baris. Di bawah 640 px gambar langkah dipotong ke
bagian yang berubah, karena hero sudah menampilkan kwitansi utuh.

## Teknik

- **Kwitansi** (`Receipt.tsx`) adalah SVG dalam milimeter (`viewBox="0 0 210 148"`, A5 lanskap).
  Nilainya diisi `fillPlaceholders`, dan QR serta barcode digambar `codeShapes`. Keduanya kode
  yang dipakai editor, jadi format rupiah, terbilang, dan tanggalnya sama.
- **Ikon** (`icons.tsx`) diekspor satu per satu dari `@phosphor-icons/react/dist/ssr`, supaya
  hanya yang dipakai yang masuk bundel. Tambahkan ikon baru di berkas itu, dan pakai `Ink` untuk
  versi dua pelat.
- **JavaScript** hanya untuk contoh di hero dan menu ponsel. Tanpa JavaScript, kwitansi tampil
  terisi dan menu tetap bisa dibuka karena memakai `<details>`.
- **Gerak** memakai CSS saja, dan tidak berjalan dengan reduced motion.
- **Judul hero** diukur dengan `cqi`. `hero.line` di `content.ts` adalah lebar baris terpanjang
  dalam em; ukur ulang kalau judulnya diganti.
- **Posisi di kwitansi** ada di dua tempat: `FIELDS` di `Receipt.tsx` dan `layout()` di
  `scripts/tools/capture-landing.cjs`. Ubah keduanya, lalu buat ulang gambarnya.
- **Gambar** dibuat `pnpm run capture:landing` dari hasil build: kwitansi kosong dicetak ke PDF,
  dibuka di editor, lalu difoto untuk ID dan EN. Skrip itu juga membuat gambar pratinjau tautan.
  Posisi penanda ada di `EDITOR_NOTES` dalam persen; periksa lagi kalau tata letak editor berubah.
