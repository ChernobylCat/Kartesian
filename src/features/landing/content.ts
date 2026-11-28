import type { Locale } from '@/i18n/core';

/**
 * The receipt shown in the hero and in "How it works". Labels are the pre-printed form;
 * `fields` are the placeholders the editor would hold, filled from `rows` at build time with
 * the editor's own merge code, so the formatting matches what the editor prints.
 * Names, amounts and purposes are invented examples.
 */
export type ReceiptCopy = {
  title: string;
  number: string;
  from: string;
  sum: string;
  purpose: string;
  amount: string;
  receiver: string;
  fields: {
    number: string;
    from: string;
    sum: string;
    purpose: string;
    amount: string;
    date: string;
  };
  rows: Record<string, string>[];
  stamp: string;
};

/** Copy for one language of the landing page. Icons and layout live in LandingPage. */
export type LandingCopy = {
  meta: { title: string; description: string };
  skip: string;
  home: string;
  nav: { label: string; steps: string; features: string; privacy: string };
  /** Link to the other language, written in that language. */
  switchLanguage: { href: string; label: string; lang: Locale };
  openEditor: string;
  hero: {
    label: string;
    title: string;
    lede: string;
    secondary: string;
    meta: string;
    figure: string;
  };
  run: {
    /** `{current}` and `{total}` are replaced in the page. */
    row: string;
    offset: string;
    pause: string;
    play: string;
  };
  receipt: ReceiptCopy;
  steps: {
    title: string;
    items: { title: string; body: string }[];
    pdf: string;
    detected: string;
    figure: string;
  };
  editor: { title: string; body: string; notes: string[]; alt: string };
  features: {
    title: string;
    items: { title: string; body: string }[];
    specs: { value: string; unit: string; label: string }[];
  };
  privacy: {
    title: string;
    body: string;
    points: { title: string; body: string }[];
    alt: string;
  };
  cta: { title: string; body: string };
  footer: {
    license: string;
    label: string;
    editor: string;
    source: string;
    credits: string;
  };
};

export const LANDING: Record<Locale, LandingCopy> = {
  id: {
    meta: {
      title: 'Kartesian: cetak data tepat di formulir pracetak',
      description:
        'Editor cetak di browser untuk formulir pracetak. Letakkan teks, barcode, dan QR dengan ketelitian 0,1 mm, isi dari CSV, lalu cetak. Tanpa server, tanpa akun.',
    },
    skip: 'Lewati ke konten',
    home: 'Kartesian, beranda',
    nav: { label: 'Navigasi halaman', steps: 'Cara kerja', features: 'Fitur', privacy: 'Privasi' },
    switchLanguage: { href: '/en/', label: 'English', lang: 'en' },
    openEditor: 'Buka editor',
    hero: {
      label: 'Editor cetak untuk formulir pracetak',
      title: 'Data jatuh tepat di kolomnya.',
      lede: 'Letakkan teks, angka, barcode, dan QR di atas kwitansi, slip, atau formulir apa pun dengan ketelitian 0,1 mm. Susun sekali, isi hingga 100 dokumen dari satu file CSV, lalu cetak dari browser atau ekspor ke PDF.',
      secondary: 'Lihat cara kerja',
      meta: 'Gratis dan open source (Apache 2.0). Tanpa akun, tetap jalan offline.',
      figure:
        'Contoh: kwitansi pracetak yang diisi dari tiga baris CSV. Setiap baris dicetak tepat di kolomnya, lalu diberi stempel lunas.',
    },
    run: {
      row: 'Baris CSV {current} dari {total}',
      offset: 'Offset',
      pause: 'Jeda contoh',
      play: 'Putar contoh',
    },
    receipt: {
      title: 'KWITANSI',
      number: 'No.',
      from: 'Sudah terima dari',
      sum: 'Uang sejumlah',
      purpose: 'Untuk pembayaran',
      amount: 'Jumlah',
      receiver: 'Penerima',
      fields: {
        number: '{{no}}',
        from: '{{nama}}',
        sum: '{{nominal|words}} Rupiah',
        purpose: '{{untuk}}',
        amount: '{{nominal|rupiah}}',
        date: '{{kota}}, {{tanggal|date:d MMMM yyyy}}',
      },
      rows: [
        {
          no: 'KW/0147',
          nama: 'Budi Santoso',
          nominal: '1250000',
          untuk: 'SPP semester ganjil 2026/2027',
          kota: 'Bandung',
          tanggal: '14/08/2026',
        },
        {
          no: 'KW/0148',
          nama: 'Siti Rahmawati',
          nominal: '875000',
          untuk: 'Iuran koperasi bulan November',
          kota: 'Bandung',
          tanggal: '03/11/2026',
        },
        {
          no: 'KW/0149',
          nama: 'CV Maju Bersama',
          nominal: '12400000',
          untuk: 'Sewa tenda dan kursi acara',
          kota: 'Cimahi',
          tanggal: '21/11/2026',
        },
      ],
      stamp: '/assets/landing/stamps/stamp-lunas.webp',
    },
    steps: {
      title: 'Dari formulir kosong ke hasil cetak dalam tiga langkah.',
      items: [
        {
          title: 'Pasang formulirnya',
          body: 'Unggah PDF formulir (hingga 25 MB dan 50 halaman). Halamannya tampil di bawah kanvas sebagai panduan posisi, dan tidak ikut tercetak.',
        },
        {
          title: 'Tandai field',
          body: 'Deteksi otomatis membaca AcroForm, tabel, kotak, dan garis isian. Tinjau kandidatnya, lalu terapkan sebagai placeholder seperti {{nama}} atau {{nominal|rupiah}}.',
        },
        {
          title: 'Kalibrasi, lalu cetak',
          body: 'Geser offset X/Y sampai cocok dengan printer Anda, lalu cetak langsung dari browser atau ekspor ke PDF dan HTML mandiri, untuk semua dokumen atau sebagian saja.',
        },
      ],
      pdf: 'kwitansi.pdf, halaman 1',
      detected: '6 field terdeteksi',
      figure:
        'Kwitansi yang sama dalam tiga keadaan: PDF formulir kosong, field yang terdeteksi sebagai placeholder, lalu hasil cetak setelah kalibrasi.',
    },
    editor: {
      title: 'Ini editornya.',
      body: 'Satu layar untuk menyusun, mengisi, dan mencetak. Semua yang Anda lihat berjalan di browser.',
      notes: [
        'Penggaris milimeter di dua sisi kanvas, dengan garis bantu yang bisa diklik.',
        'PDF formulir tampil di bawah kanvas sebagai panduan, tidak ikut tercetak.',
        'Panel properti untuk posisi, ukuran, huruf, dan format setiap elemen.',
      ],
      alt: 'Kanvas editor Kartesian: formulir F4 dari PDF panduan dengan nama, NIK, dan alamat yang sudah diposisikan di kolomnya, serta penggaris milimeter di tepi kanvas.',
    },
    features: {
      title: 'Dibuat untuk pekerjaan yang harus pas sampai milimeter.',
      items: [
        {
          title: 'Kertas apa saja',
          body: 'A3, A4, A5, B5, F4, Letter, Legal, atau ukuran kustom, potret maupun lanskap. Tampilan dalam milimeter, inci, atau poin.',
        },
        {
          title: 'Edit secara visual',
          body: 'Drag, resize ke 8 arah, rata dan distribusi, grid dengan snap, panel layer, grup, salin-tempel antar dokumen, plus undo sampai 50 langkah.',
        },
        {
          title: 'Gabung data dari CSV',
          body: 'Satu baris CSV menjadi satu dokumen. Format nilai langsung di placeholder: rupiah, terbilang, angka, tanggal, huruf besar.',
        },
        {
          title: 'Teks yang pas di kolom',
          body: 'Rata kiri, tengah, atau kanan, jarak huruf dan baris, kotak per huruf untuk NIK, dan perkecil otomatis agar teks panjang tetap muat.',
        },
        {
          title: 'Barcode, QR, dan tanda',
          body: 'Code 128, EAN-13, dan QR yang bisa diisi dari data, serta centang, silang, garis, dan kotak penutup untuk formulir.',
        },
        {
          title: 'Cetak, PDF, atau HTML',
          body: 'Ekspor PDF vektor tanpa dialog cetak, atau cetak sebagian dokumen dan rentang halaman.',
        },
        {
          title: 'Workspace dan templat',
          body: 'Simpan beberapa workspace untuk pekerjaan berbeda, dan jadikan layout yang sering dipakai sebagai templat.',
        },
        {
          title: 'Deteksi field opsional',
          body: 'PDF.js bekerja di browser. Untuk dokumen hasil scan, pasang service lokal PyMuPDF atau PaddleOCR.',
        },
        {
          title: 'Tetap jalan offline',
          body: 'Setelah dibuka sekali, editor, pembaca PDF, dan font tersimpan di perangkat. Bisa dipasang sebagai aplikasi.',
        },
      ],
      specs: [
        { value: '0,1', unit: 'mm', label: 'ketelitian posisi' },
        { value: '7', unit: '+ kustom', label: 'ukuran kertas' },
        { value: '±50', unit: 'mm', label: 'offset printer' },
        { value: '100', unit: 'dok.', label: 'per workspace' },
      ],
    },
    privacy: {
      title: 'Data Anda tidak pernah meninggalkan perangkat.',
      body: 'Data nasabah, nomor identitas, dan nominal biasanya tidak boleh keluar dari kantor. Kartesian tidak punya server tempat data itu dikirim.',
      points: [
        {
          title: 'Tersimpan lokal.',
          body: 'Workspace, PDF, dan gambar disimpan di IndexedDB browser Anda. Backup bisa diunduh kapan saja.',
        },
        {
          title: 'Satu tab, satu penulis.',
          body: 'Bila editor terbuka di dua tab, tab kedua menjadi hanya-baca agar data tidak saling menimpa.',
        },
        {
          title: 'Deteksi tetap di mesin Anda.',
          body: 'Service PyMuPDF dan PaddleOCR berjalan di localhost, bukan di cloud.',
        },
      ],
      alt: 'Ilustrasi: meja layanan kantor dengan printer laser, tumpukan formulir, stempel, dan kalkulator.',
    },
    cta: {
      title: 'Siapkan layout pertama Anda.',
      body: 'Tidak perlu mendaftar. Editor langsung terbuka di browser dan tersimpan di perangkat ini.',
    },
    footer: {
      license: 'Dirilis dengan lisensi Apache 2.0.',
      label: 'Tautan kaki',
      editor: 'Editor',
      source: 'Kode sumber',
      credits: 'Huruf: Archivo dan IBM Plex Mono. Ikon, foto, dan stempel dibuat dengan Recraft.',
    },
  },
  en: {
    meta: {
      title: 'Kartesian: print data exactly where the form expects it',
      description:
        'A browser print editor for pre-printed forms. Place text, barcodes and QR codes to within 0.1 mm, fill them from a CSV, then print. No server, no account.',
    },
    skip: 'Skip to content',
    home: 'Kartesian, home',
    nav: {
      label: 'Page navigation',
      steps: 'How it works',
      features: 'Features',
      privacy: 'Privacy',
    },
    switchLanguage: { href: '/', label: 'Bahasa Indonesia', lang: 'id' },
    openEditor: 'Open the editor',
    hero: {
      label: 'Print editor for pre-printed forms',
      title: 'Every value lands in its box.',
      lede: 'Place text, numbers, barcodes and QR codes on receipts, slips or any form to within 0.1 mm. Lay it out once, fill up to 100 documents from one CSV file, then print from the browser or export a PDF.',
      secondary: 'See how it works',
      meta: 'Free and open source (Apache 2.0). No account, and it works offline.',
      figure:
        'Example: a pre-printed receipt filled from three CSV rows. Each row prints exactly in its fields and is then stamped as paid.',
    },
    run: {
      row: 'CSV row {current} of {total}',
      offset: 'Offset',
      pause: 'Pause the example',
      play: 'Play the example',
    },
    receipt: {
      title: 'RECEIPT',
      number: 'No.',
      from: 'Received from',
      sum: 'The sum of',
      purpose: 'In payment of',
      amount: 'Amount',
      receiver: 'Received by',
      fields: {
        number: '{{no}}',
        from: '{{name}}',
        sum: '{{amount|words}} Rupiah',
        purpose: '{{for}}',
        amount: '{{amount|rupiah}}',
        date: '{{city}}, {{date|date:d MMMM yyyy}}',
      },
      rows: [
        {
          no: 'R/0147',
          name: 'Budi Santoso',
          amount: '1250000',
          for: 'School fees, first term 2026/2027',
          city: 'Bandung',
          date: '14/08/2026',
        },
        {
          no: 'R/0148',
          name: 'Siti Rahmawati',
          amount: '875000',
          for: 'Cooperative dues for November',
          city: 'Bandung',
          date: '03/11/2026',
        },
        {
          no: 'R/0149',
          name: 'CV Maju Bersama',
          amount: '12400000',
          for: 'Tent and chair rental',
          city: 'Cimahi',
          date: '21/11/2026',
        },
      ],
      stamp: '/assets/landing/stamps/stamp-paid.webp',
    },
    steps: {
      title: 'From a blank form to a printed page in three steps.',
      items: [
        {
          title: 'Add the form',
          body: 'Upload the form as a PDF (up to 25 MB and 50 pages). Its pages appear under the canvas as a placement guide and are never printed.',
        },
        {
          title: 'Mark the fields',
          body: 'Automatic detection reads AcroForms, tables, boxes and fill-in lines. Review the candidates, then apply them as placeholders such as {{name}} or {{amount|rupiah}}.',
        },
        {
          title: 'Calibrate, then print',
          body: 'Adjust the X/Y offset until it matches your printer, then print straight from the browser or export a PDF or standalone HTML file, for every document or only some.',
        },
      ],
      pdf: 'receipt.pdf, page 1',
      detected: '6 fields detected',
      figure:
        'The same receipt in three states: the blank form PDF, the fields detected as placeholders, and the printed result after calibration.',
    },
    editor: {
      title: 'This is the editor.',
      body: 'One screen to lay out, fill and print. Everything you see runs in the browser.',
      notes: [
        'Millimetre rulers on two sides of the canvas, with guides you add by clicking.',
        'The form PDF sits under the canvas as a guide and is never printed.',
        'A properties panel for the position, size, type and format of every element.',
      ],
      alt: 'The Kartesian editor canvas: an F4 form from a PDF guide with a name, ID number and address already placed in their fields, and millimetre rulers along the edges.',
    },
    features: {
      title: 'Built for work that has to fit to the millimetre.',
      items: [
        {
          title: 'Any paper size',
          body: 'A3, A4, A5, B5, F4, Letter, Legal or a custom size, in portrait or landscape. Shown in millimetres, inches or points.',
        },
        {
          title: 'Visual editing',
          body: 'Drag, resize from 8 handles, align and distribute, snap to a grid, use layers and groups, copy and paste between documents, with up to 50 steps of undo.',
        },
        {
          title: 'Merge data from a CSV',
          body: 'Each CSV row becomes a document. Format values right in the placeholder: currency, amounts in words, numbers, dates, capitals.',
        },
        {
          title: 'Text that fits the box',
          body: 'Left, centre or right alignment, letter and line spacing, one box per character for ID numbers, and shrink to fit so long values are never cut off.',
        },
        {
          title: 'Barcodes, QR and marks',
          body: 'Code 128, EAN-13 and QR codes that can be filled from data, plus ticks, crosses, lines and cover boxes for forms.',
        },
        {
          title: 'Print, PDF or HTML',
          body: 'Export a vector PDF without the print dialog, or print only some documents and page ranges.',
        },
        {
          title: 'Workspaces and templates',
          body: 'Keep separate workspaces for different jobs, and save layouts you reuse as templates.',
        },
        {
          title: 'Optional field detection',
          body: 'PDF.js runs in the browser. For scanned documents, install the local PyMuPDF or PaddleOCR service.',
        },
        {
          title: 'Works offline',
          body: 'After the first visit, the editor, PDF reader and fonts stay on your device. It can be installed as an app.',
        },
      ],
      specs: [
        { value: '0.1', unit: 'mm', label: 'placement precision' },
        { value: '7', unit: '+ custom', label: 'paper sizes' },
        { value: '±50', unit: 'mm', label: 'printer offset' },
        { value: '100', unit: 'docs', label: 'per workspace' },
      ],
    },
    privacy: {
      title: 'Your data never leaves your device.',
      body: 'Customer details, ID numbers and amounts usually must not leave the office. Kartesian has no server to send them to.',
      points: [
        {
          title: 'Stored locally.',
          body: 'Workspaces, PDFs and images are kept in your browser’s IndexedDB. Download a backup at any time.',
        },
        {
          title: 'One tab, one writer.',
          body: 'If the editor is open in two tabs, the second becomes read-only so they never overwrite each other.',
        },
        {
          title: 'Detection stays on your machine.',
          body: 'The PyMuPDF and PaddleOCR services run on localhost, not in the cloud.',
        },
      ],
      alt: 'Illustration: an office service counter with a laser printer, a stack of forms, a rubber stamp and a calculator.',
    },
    cta: {
      title: 'Set up your first layout.',
      body: 'No sign-up needed. The editor opens right in your browser and saves to this device.',
    },
    footer: {
      license: 'Released under the Apache 2.0 licence.',
      label: 'Footer links',
      editor: 'Editor',
      source: 'Source code',
      credits: 'Type: Archivo and IBM Plex Mono. Icons, photos and stamps made with Recraft.',
    },
  },
};
