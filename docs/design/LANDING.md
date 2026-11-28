# Desain landing page

Catatan arah desain landing page (`/` dan `/en/`). Baca ini sebelum mengubah tampilan landing
supaya keputusan berikutnya tetap konsisten.

## Brief

- **Subjek:** Kartesian, editor cetak koordinat di browser untuk formulir pracetak.
- **Pengunjung:** staf administrasi sekolah, koperasi, kantor desa, bank, dan usaha kecil yang
  mencetak data ke kwitansi, slip, atau formulir yang sudah tercetak.
- **Tugas halaman:** dalam 3 detik pengunjung paham apa ini, lalu membuka editor. Tidak ada
  akun, jadi satu tombol "Buka editor" adalah satu-satunya konversi.
- **Batasan:** Next.js static export, CSP `'self'` (font dan gambar harus di-host sendiri),
  semua file `out/` ikut di-precache service worker (jaga ukuran aset), dua bahasa.

## Konsep

Tiga kandidat:

|                 | Ide                                                                                                                                                       | Jangkar                                                                             | O / F / Fe / P    |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------- |
| A. Nama         | Halaman sebagai bidang Kartesius: crosshair membaca koordinat mm di mana-mana                                                                             | nama produk, ketelitian 0,1 mm                                                      | 3 / 4 / 5 / 3     |
| **B. Material** | **Satu proses cetak: formulir pracetak diam di halaman, data adalah lapisan terpisah yang bergeser masuk register sampai setiap nilai duduk di kolomnya** | **pekerjaan inti produk: data di atas formulir, plus kalibrasi offset X/Y printer** | **4 / 5 / 4 / 2** |
| C. Tempat       | Halaman sebagai lembar F4 kantor Indonesia, ditutup stempel                                                                                               | kertas F4, stempel, kwitansi                                                        | 3 / 4 / 4 / 2     |

Dipilih **B**: paling dekat dengan pekerjaan nyata produk dan headline-nya sudah mengatakannya.
Dari C diambil satu detail: stempel **LUNAS** mendarat di kwitansi setelah data masuk register,
dan halaman 404 adalah printer yang kertasnya macet.

```
Idea:        Formulir pracetak diam, data dari CSV adalah lapisan tinta yang bergeser masuk register sampai pas di kolomnya.
Metaphor:    registrasi cetak dan kalibrasi offset printer (tanda registrasi, offset X/Y, cetakan yang meleset).
Signature:   kwitansi di hero dicetak ulang dari setiap baris CSV: data muncul meleset, tanda registrasinya
             bergeser menyatu dengan tanda di formulir, pembacaan offset turun ke +0,0, lalu stempel LUNAS mendarat.
Emotion:     lega dan yakin: "oh, datanya benar-benar jatuh di kotaknya".
Motion verb: "masuk register": bergeser lurus lalu berhenti mati, tanpa pantulan, seperti nudge 0,1 mm.
Screenshot:  kwitansi biru yang terisi tinta hitam, tanda registrasi menyatu, stempel LUNAS miring di pojok.
```

Uji generik: model biasa akan membuat hero split dengan screenshot dalam bingkai browser dan
sembilan kartu fitur. Yang diubah: screenshot diganti formulir hidup yang diisi oleh kode merge
asli editor (`fillPlaceholders`), kartu fitur diganti lembar isian bergaris, eyebrow di atas
setiap judul dibuang, dan warna aksen diambil dari tinta stempel, bukan gradien.

## Sistem visual

**Palet** (terang; kertas tetap kertas di mode gelap):

| Peran  | Nilai                                       | Sumber                                                     |
| ------ | ------------------------------------------- | ---------------------------------------------------------- |
| ground | `#f1f2ee` (gelap: `#0e1012`)                | meja kantor / ruang cetak                                  |
| paper  | `#ffffff`                                   | kertas HVS, selalu putih di kedua mode                     |
| ink    | `#121417` (gelap: `#e9ebe7`)                | tinta printer hitam                                        |
| muted  | `#565c63` (gelap: `#9ba1a8`)                | teks sekunder, lolos AA                                    |
| line   | ink 14%                                     | garis isian                                                |
| form   | `#2b5fc7`                                   | tinta biru formulir pracetak                               |
| stamp  | `#b5126f` (gelap di luar kertas: `#ff6fb7`) | tinta stempel; juga warna offset dan fokus. Dipakai jarang |

**Tipe:** Archivo variable (wdth 75 sampai 125, wght 400 sampai 800) untuk display dan teks;
display memakai lebar 75 (kondensed, seperti judul formulir) dengan berat 780. IBM Plex Mono
untuk apa pun yang dicetak printer atau dibaca mesin: data di kwitansi, koordinat, offset,
angka spesifikasi. Keduanya OFL, di-host sendiri di `assets/landing/fonts`.

**Grid:** 12 kolom, gutter `clamp(16px, 2.4vw, 32px)`, lebar maksimum 1320 px. Tiga garis
gantung: kolom 1, kolom 6, kolom 8.

**Bentuk:** radius 0 untuk kertas (kertas berpotongan lurus), 6 px untuk kontrol.

**Gerak:** satu kurva `cubic-bezier(0.16, 1, 0.3, 1)` ("register"), 0,9 s untuk lapisan data,
0,35 s untuk hover. Tanpa pantulan. Stempel memakai kurva masuk yang tajam (`0.2, 0, 0, 1`).

## Komposisi

```
HERO (split frame)            | label · H1 kondensed raksasa · lede · CTA |  kwitansi hidup + pembacaan offset |
PENGGARIS                     | 0 .. 210 mm, penanda mengikuti pointer                                     |
CARA KERJA (sticky narrative) | langkah 1-3 bergulir di kiri | kwitansi yang sama menempel: PDF → field → cetak |
EDITOR (asymmetric pair)      | screenshot editor asli 8 kolom | tiga catatan di 4 kolom                    |
FITUR (lembar isian)          | 9 baris: ikon di keping kertas | judul | isi, bergaris seperti formulir      |
SPESIFIKASI (data)            | 0,1 mm · 7 ukuran · ±50 mm · 100 dokumen, angka mono besar                  |
PRIVASI (full-bleed)          | foto meja layanan + scrim gelap, judul dan tiga poin                         |
PENUTUP (footer as finale)    | CTA dalam tanda potong · wordmark besar · tautan                            |
404                           | foto printer macet · "Kertasnya macet." · kembali                             |
```

Di ponsel: hero bertumpuk (judul, lalu kwitansi selebar layar), kwitansi di Cara kerja menempel
di bawah header sementara langkah bergulir, baris fitur menjadi satu kolom.

## Interaksi

- **Tombol utama:** empat siku registrasi berwarna stempel bergeser masuk dan mengunci di sudut
  tombol, panah maju 4 px. Sentuh: tekan 0,98.
- **Tautan navigasi:** garis isian titik-titik tergambar di bawah tautan.
- **Tautan utilitas** (bahasa, kaki halaman): hanya warna dan garis bawah.
- **Idle:** kwitansi hero berganti baris CSV setiap ~5 detik (hanya saat terlihat), dengan
  tombol jeda yang terlihat (WCAG 2.2.2). Dengan reduced motion: berhenti di baris pertama,
  tanpa transisi; tombol tetap bisa memutar.
- **Penggaris:** penanda mm mengikuti pointer (pointer halus saja).

## Teknik

- Tanpa GSAP dan Lenis. Halaman ini produk di dalam PWA offline dengan CSP ketat; semua gerak
  bisa dicapai dengan transisi CSS dan satu modul klien kecil (`LandingMotion.tsx`) yang memakai
  IntersectionObserver, bukan listener scroll. Scroll tetap native.
- Kwitansi adalah SVG dalam satuan milimeter (`viewBox="0 0 210 148"`, A5 lanskap), jadi offset
  0,1 mm di halaman benar-benar 0,1 satuan. Datanya diisi saat build oleh `fillPlaceholders`
  dari editor, jadi format rupiah, terbilang, dan tanggal sama persis dengan hasil editor.
- Tanpa JavaScript: kwitansi tampil terisi dan terkunci, Cara kerja menampilkan keadaan akhir.

## Aset Recraft

| Aset                     | Cara dibuat                                                                                                                                                                                 | File                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 9 ikon fitur             | `recraftv4_1_vector` lembar 3×3, lalu gaya kustom "Kartesian form-ink line icons" dari lembar itu untuk mengganti tiga ikon; dipotong per sel dan diwarnai ulang                            | `assets/landing/icons/*.svg`                    |
| Foto meja layanan        | `recraftv4_1_raster`, lalu `crisp_upscale` 2×                                                                                                                                               | `assets/landing/photos/office-*.{avif,webp}`    |
| Foto printer macet (404) | gaya raster kustom "Kartesian office counter photo" dari foto meja, supaya satu "mata"                                                                                                      | `assets/landing/photos/paper-jam-*.{avif,webp}` |
| Stempel LUNAS / PAID     | raster, lalu `image_edit` untuk versi PAID dengan huruf yang sama, `vectorize_image` untuk tepi tinta yang bersih; hasil vektor (2 sampai 3 MB) dirender ulang menjadi WebP beralpha 560 px | `assets/landing/stamps/*.webp`                  |

Semua gambar adalah ilustrasi buatan AI, bukan foto pelanggan atau kantor nyata.

## QA

Putaran pertama (screenshot `shoot.mjs --crawl`, `audit.mjs`, lalu penilai terpisah yang hanya
melihat screenshot dan laporan): **7,0** (Design 6,5, Usability 7, Creativity 7,5, Content 7,5).
Penilai membaca idenya persis seperti kartu konsep di atas.

Yang diperbaiki setelahnya:

- Font merek tidak muncul di kunjungan pertama pada ponsel lambat (`font-display: optional`).
  Sekarang `swap`, dengan wajah sistem yang sempit sebagai pengganti sementara untuk judul.
- Ganti bahasa memakai view transition lintas dokumen: header dan kwitansi tetap di tempat,
  sisanya berganti, dan kwitansi tidak mengulang intronya.
- Halaman 404 punya judul sendiri, tautan ke editor, dan hover yang sama dengan tombol lain.
- Ponsel: tautan bagian tampil sebagai baris kedua di header; kwitansi yang menempel di Cara kerja
  dibatasi sekitar sepertiga tinggi layar.
- Baris fitur mendapat garis titik penghubung seperti formulir; angka spesifikasi berdiri di atas
  garis ukur dengan tanda ujung.
- Header selebar layar, tautan bahasa memakai garis isian yang sama, ikon "teks pas di kolom"
  dibuat ulang dengan gaya Recraft yang sama.

Putaran kedua (penilai baru, tanpa melihat skor lama): **7,5** (Design, Usability, Creativity
dan Content masing-masing 7,5; Semantics/SEO, Animations, WPO dan Markup 8). Setelahnya: tautan
lewati menutupi seluruh bar header, scroll tidak lagi smooth (fokus keyboard langsung terlihat),
scrim foto Privasi diperkuat, angka 404 dicetak besar dengan bayangan meleset, "Rupiah" kapital
di kwitansi English.

Saran penilai yang belum dikerjakan karena mengubah struktur: memecah sembilan baris fitur menjadi
beberapa pita dan memperagakan dua fitur langsung di kwitansi (teks yang mengecil agar muat, NIK
per kotak); di ponsel melepas kwitansi yang menempel di Cara kerja dan memakai gambar per langkah;
header 404 lengkap dan 404 English untuk `/en/`; sisi kanan lembar CTA yang masih kosong.

Belum dikerjakan: screenshot editor masih dokumen showcase berbahasa Indonesia (juga di `/en/`),
dan semua gambar adalah ilustrasi AI. Foto atau pindaian kwitansi asli yang dicetak dengan
Kartesian akan menaikkan skor Content.

`keyboard.invisibleFocus` di laporan adalah artefak smooth scroll: pengecek memotret sebelum
gulirnya selesai. Diperiksa manual, ke-12 titik fokus terlihat dan tidak tertutup header.
