import type { Locale } from '@/i18n/core';

/**
 * The example form used all over the page. Labels are the pre-printed form; `fields` are the
 * placeholders the editor would hold, filled from `example` with the editor's own merge code.
 * Names, amounts and purposes are invented examples.
 */
export type ReceiptCopy = {
  title: string;
  number: string;
  from: string;
  sum: string;
  purpose: string;
  method: string;
  /** Ways of paying, each with a tick box on the form. */
  ways: [string, string];
  amount: string;
  receiver: string;
  stamp: string;
  fields: {
    number: string;
    from: string;
    sum: string;
    purpose: string;
    amount: string;
    date: string;
  };
  example: Record<string, string>;
  /** The columns of `example` that visitors can change in the hero. */
  inputs: { name: string; amount: string };
};

type Item = { title: string; body: string };
type Spec = { label: string; value: string };

/** Copy for one language of the landing page. Icons and layout live in LandingPage. */
export type LandingCopy = {
  meta: { title: string; description: string };
  skip: string;
  home: string;
  nav: { label: string; menu: string; steps: string; features: string; privacy: string };
  /** Link to the other language; `short` is what shows, `label` its accessible name. */
  switchLanguage: { href: string; label: string; short: string; lang: Locale };
  openEditor: string;
  hero: {
    label: string;
    /** Set as separate lines; `highlight` prints in the page's ink. */
    title: string[];
    highlight: number;
    /** Width of the longest line in em, so the headline can fill its column. */
    line: number;
    lede: string;
    facts: [string, string, string];
  };
  try: {
    title: string;
    group: string;
    /** `{name}` and `{amount}` are replaced in the page. */
    figure: string;
    aligned: string;
    /** `{x}` and `{y}` are millimetres. */
    off: string;
    name: string;
    amount: string;
    offsetX: string;
    offsetY: string;
    /** `{field}` is the offset's label. */
    less: string;
    more: string;
    tools: string;
    check: string;
    qr: string;
    barcode: string;
    reset: string;
  };
  receipt: ReceiptCopy;
  steps: { index: string; title: string; note: string; items: (Item & { figure: string })[] };
  editor: { label: string; title: string; body: string; notes: Item[]; alt: string };
  features: {
    index: string;
    title: string;
    note: string;
    boxes: Item;
    qr: Item & { alt: string };
    shrink: Item & { examples: string[] };
    barcode: Item & { alt: string };
    marks: Item;
    specs: Spec[];
  };
  privacy: { label: string; title: string; hollow: string; body: string; facts: Spec[] };
  footer: { license: string; label: string; editor: string; source: string; credits: string };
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
    nav: {
      label: 'Navigasi halaman',
      menu: 'Menu',
      steps: 'Cara kerja',
      features: 'Fitur',
      privacy: 'Privasi',
    },
    switchLanguage: { href: '/?lang=en', label: 'EN, English', short: 'EN', lang: 'en' },
    openEditor: 'Buka editor',
    hero: {
      label: 'Editor cetak untuk formulir pracetak',
      title: ['Data jatuh', 'tepat di', 'kolomnya.'],
      highlight: 2,
      line: 4,
      lede: 'Kartesian mencetak nama, nominal, dan tanggal di atas kwitansi, slip, atau formulir yang sudah jadi. Setiap nilai ditempatkan sampai ketelitian 0,1\u00a0mm.',
      facts: ['Gratis', 'Tanpa akun', 'Jalan offline'],
    },
    try: {
      title: 'Coba di sini',
      group: 'Coba isi kwitansi contoh',
      figure: 'Kwitansi contoh yang sudah terisi: {name}, {amount}',
      aligned: 'Pas di kolom',
      off: 'Meleset {x} / {y} mm',
      name: 'Nama',
      amount: 'Nominal',
      offsetX: 'Offset X',
      offsetY: 'Offset Y',
      less: 'Kurangi {field}',
      more: 'Tambah {field}',
      tools: 'Elemen di kwitansi',
      check: 'Centang',
      qr: 'QR',
      barcode: 'Barcode',
      reset: 'Ulang',
    },
    receipt: {
      title: 'Kwitansi',
      number: 'No.',
      from: 'Diterima dari',
      sum: 'Uang sejumlah',
      purpose: 'Untuk pembayaran',
      method: 'Cara bayar',
      ways: ['Tunai', 'Transfer'],
      amount: 'Jumlah',
      receiver: 'Penerima',
      stamp: 'Lunas',
      fields: {
        number: '{{no}}',
        from: '{{nama}}',
        sum: '{{nominal|words}} Rupiah',
        purpose: '{{untuk}}',
        amount: '{{nominal|rupiah}}',
        date: '{{kota}}, {{tanggal|date:d MMMM yyyy}}',
      },
      example: {
        no: 'KW/0147',
        nama: 'Budi Santoso',
        nominal: '1250000',
        untuk: 'SPP semester ganjil 2026/2027',
        kota: 'Bandung',
        tanggal: '14/08/2026',
      },
      inputs: { name: 'nama', amount: 'nominal' },
    },
    steps: {
      index: 'Bagian 01 / Cara kerja',
      title: 'Tiga langkah',
      note: 'Sekali disusun, layout yang sama dipakai lagi untuk lembar berikutnya.',
      items: [
        {
          title: 'Unggah PDF-nya',
          body: 'Formulir tampil di bawah kanvas sebagai panduan posisi. Formulirnya sendiri tidak ikut tercetak.',
          figure: 'Kwitansi pracetak yang masih kosong',
        },
        {
          title: 'Tandai kolomnya',
          body: 'Kotak dan garis isian dikenali otomatis. Tinjau, setujui, lalu isi satu per satu atau dari file CSV.',
          figure: 'Kwitansi yang sama dengan kolom isian yang sudah ditandai',
        },
        {
          title: 'Cetak di atasnya',
          body: 'Geser offset sampai cocok dengan printer Anda, lalu cetak langsung atau simpan sebagai PDF.',
          figure: 'Kwitansi yang sama setelah terisi dan dicap lunas',
        },
      ],
    },
    editor: {
      label: 'Bagian 02 / Editor',
      title: 'Ini editornya.',
      body: 'Menyusun, mengisi, dan mencetak, semuanya di satu layar.',
      notes: [
        {
          title: 'Penggaris milimeter',
          body: 'Posisi terbaca di dua sisi kertas. Klik penggaris untuk memasang garis bantu.',
        },
        {
          title: 'Tarik atau ketik',
          body: 'Geser teksnya langsung di kertas, atau isi angka X dan Y.',
        },
        {
          title: 'Kolom terdeteksi',
          body: 'Kotak isian di PDF dikenali otomatis. Anda tinggal meninjau.',
        },
        {
          title: 'Gabung CSV',
          body: 'Satu baris data menjadi satu dokumen, sampai 100 dokumen sekaligus.',
        },
      ],
      alt: 'Editor Kartesian yang sedang membuka kwitansi A5: nama, nominal, dan tanggal sudah berada di kolomnya, dengan penggaris milimeter di dua sisi dan panel properti di kiri.',
    },
    features: {
      index: 'Bagian 03 / Fitur',
      title: 'Yang bisa dicetak',
      note: 'Barcode dan QR di bawah ini asli, digambar oleh kode yang sama dengan editornya.',
      boxes: {
        title: 'Angka per kotak',
        body: 'NIK, NPWP, dan nomor rekening jatuh tepat di kotaknya masing-masing.',
      },
      qr: {
        title: 'QR',
        body: 'Isinya bisa berbeda di setiap lembar. Yang ini membuka kode sumber Kartesian.',
        alt: 'Kode QR ke repositori Kartesian di GitHub',
      },
      shrink: {
        title: 'Teks mengecil sendiri',
        body: 'Nama yang panjang tetap muat di kolom yang sama.',
        examples: [
          'Siti Aminah',
          'Muhammad Rizky Pratama',
          'Raden Ajeng Kusumawardhani Prameswari',
        ],
      },
      barcode: {
        title: 'Barcode',
        body: 'Code 128 dan EAN-13, diisi dari data.',
        alt: 'Barcode Code 128 berisi KW/0147',
      },
      marks: {
        title: 'Tanda dan garis',
        body: 'Centang, silang, titik, garis coret, dan kotak penutup.',
      },
      specs: [
        { label: 'Ketelitian', value: '0,1 mm' },
        { label: 'Kertas', value: 'A3, A4, A5, B5, F4, Letter, Legal, kustom' },
        { label: 'Offset printer', value: '±50 mm' },
        { label: 'Format data', value: 'Rupiah, terbilang, tanggal' },
        { label: 'PDF panduan', value: 'Hingga 25 MB, 50 halaman' },
        { label: 'Hasil', value: 'Cetak, PDF, atau HTML' },
        { label: 'Layout', value: 'Bisa disimpan jadi templat' },
        { label: 'Hasil scan', value: 'OCR lokal, opsional' },
      ],
    },
    privacy: {
      label: 'Bagian 04 / Privasi',
      title: 'Datanya tidak',
      hollow: 'ke mana-mana.',
      body: 'Daftar nama dan nominal dibuka, diisi, dan dicetak di komputer Anda sendiri. Kartesian tidak punya server untuk menerimanya.',
      facts: [
        { label: 'Server', value: 'Tidak ada' },
        { label: 'Akun', value: 'Tidak perlu' },
        { label: 'Internet', value: 'Sekali di awal' },
        { label: 'Biaya', value: 'Gratis' },
      ],
    },
    footer: {
      license: 'Dirilis dengan lisensi Apache 2.0.',
      label: 'Tautan kaki',
      editor: 'Editor',
      source: 'Kode sumber',
      credits:
        'Ikon: Phosphor Icons (MIT). Huruf: Big Shoulders, Archivo, Space Grotesk, dan JetBrains Mono (OFL).',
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
      menu: 'Menu',
      steps: 'How it works',
      features: 'Features',
      privacy: 'Privacy',
    },
    switchLanguage: { href: '/id/', label: 'ID, Bahasa Indonesia', short: 'ID', lang: 'id' },
    openEditor: 'Open editor',
    hero: {
      label: 'Print editor for pre-printed forms',
      title: ['Every value', 'lands in', 'its box.'],
      highlight: 2,
      line: 4.34,
      lede: 'Kartesian prints names, amounts and dates onto receipts, slips or forms you already have. Every value is placed to within 0.1\u00a0mm.',
      facts: ['Free', 'No account', 'Works offline'],
    },
    try: {
      title: 'Try it here',
      group: 'Try filling the example receipt',
      figure: 'Example receipt, filled in: {name}, {amount}',
      aligned: 'In register',
      off: 'Off by {x} / {y} mm',
      name: 'Name',
      amount: 'Amount',
      offsetX: 'Offset X',
      offsetY: 'Offset Y',
      less: 'Decrease {field}',
      more: 'Increase {field}',
      tools: 'Elements on the receipt',
      check: 'Tick',
      qr: 'QR',
      barcode: 'Barcode',
      reset: 'Reset',
    },
    receipt: {
      title: 'Receipt',
      number: 'No.',
      from: 'Received from',
      sum: 'The sum of',
      purpose: 'Payment for',
      method: 'Paid by',
      ways: ['Cash', 'Transfer'],
      amount: 'Amount',
      receiver: 'Received by',
      stamp: 'Paid',
      fields: {
        number: '{{no}}',
        from: '{{name}}',
        sum: '{{amount|words}} Rupiah',
        purpose: '{{for}}',
        amount: '{{amount|rupiah}}',
        date: '{{city}}, {{date|date:d MMMM yyyy}}',
      },
      example: {
        no: 'R/0147',
        name: 'Budi Santoso',
        amount: '1250000',
        for: 'School fees, first term 2026/2027',
        city: 'Bandung',
        date: '14/08/2026',
      },
      inputs: { name: 'name', amount: 'amount' },
    },
    steps: {
      index: 'Section 01 / How it works',
      title: 'Three steps',
      note: 'Lay it out once, then reuse the same layout for every sheet that follows.',
      items: [
        {
          title: 'Upload the PDF',
          body: 'The form shows under the canvas as a placement guide. The form itself is never printed.',
          figure: 'A pre-printed receipt, still empty',
        },
        {
          title: 'Mark the fields',
          body: 'Boxes and fill-in lines are found automatically. Review them, approve them, then fill them by hand or from a CSV file.',
          figure: 'The same receipt with its fields marked',
        },
        {
          title: 'Print on top',
          body: 'Nudge the offset until it matches your printer, then print directly or save a PDF.',
          figure: 'The same receipt, filled in and stamped as paid',
        },
      ],
    },
    editor: {
      label: 'Section 02 / Editor',
      title: 'This is the editor.',
      body: 'Lay out, fill and print, all on one screen.',
      notes: [
        {
          title: 'Millimetre rulers',
          body: 'Read positions along two sides of the paper. Click a ruler to add a guide.',
        },
        {
          title: 'Drag or type',
          body: 'Move text directly on the paper, or enter its X and Y.',
        },
        {
          title: 'Fields, detected',
          body: 'Boxes in the PDF are found automatically. You only review them.',
        },
        {
          title: 'Merge a CSV',
          body: 'One row of data becomes one document, up to 100 documents at once.',
        },
      ],
      alt: 'The Kartesian editor with an A5 receipt open: the name, amount and date already sit in their fields, with millimetre rulers on two sides and a properties panel on the left.',
    },
    features: {
      index: 'Section 03 / Features',
      title: 'What it prints',
      note: 'The barcode and QR code below are real, drawn by the same code as the editor.',
      boxes: {
        title: 'One digit, one box',
        body: 'ID numbers, tax numbers and account numbers land in their own boxes.',
      },
      qr: {
        title: 'QR',
        body: 'It can hold something different on every sheet. This one opens the Kartesian source code.',
        alt: 'QR code linking to the Kartesian repository on GitHub',
      },
      shrink: {
        title: 'Text that shrinks to fit',
        body: 'Long names still fit in the same field.',
        examples: [
          'Siti Aminah',
          'Muhammad Rizky Pratama',
          'Raden Ajeng Kusumawardhani Prameswari',
        ],
      },
      barcode: {
        title: 'Barcodes',
        body: 'Code 128 and EAN-13, filled from your data.',
        alt: 'Code 128 barcode containing R/0147',
      },
      marks: {
        title: 'Marks and lines',
        body: 'Ticks, crosses, dots, strike-through lines and cover boxes.',
      },
      specs: [
        { label: 'Precision', value: '0.1 mm' },
        { label: 'Paper', value: 'A3, A4, A5, B5, F4, Letter, Legal, custom' },
        { label: 'Printer offset', value: '±50 mm' },
        { label: 'Data formats', value: 'Rupiah, words, dates' },
        { label: 'Guide PDF', value: 'Up to 25 MB, 50 pages' },
        { label: 'Output', value: 'Print, PDF or HTML' },
        { label: 'Layouts', value: 'Can be saved as templates' },
        { label: 'Scans', value: 'Local OCR, optional' },
      ],
    },
    privacy: {
      label: 'Section 04 / Privacy',
      title: 'Your data',
      hollow: 'stays put.',
      body: 'Names and amounts are opened, filled in and printed on your own computer. Kartesian has no server to receive them.',
      facts: [
        { label: 'Server', value: 'None' },
        { label: 'Account', value: 'Not needed' },
        { label: 'Internet', value: 'Once, at first' },
        { label: 'Price', value: 'Free' },
      ],
    },
    footer: {
      license: 'Released under the Apache 2.0 licence.',
      label: 'Footer links',
      editor: 'Editor',
      source: 'Source code',
      credits:
        'Icons: Phosphor Icons (MIT). Type: Big Shoulders, Archivo, Space Grotesk and JetBrains Mono (OFL).',
    },
  },
};
