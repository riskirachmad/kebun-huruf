// Data huruf hijaiyah, harakat, dan tahapan belajar.
// Urutan huruf diacak sekali dan ditetapkan di sini, jadi tiap kali main
// urutannya sama. Semua 28 huruf ada.

const HURUF = [
  { ch: 'ع', nama: 'Ain' },
  { ch: 'ن', nama: 'Nun' },
  { ch: 'ب', nama: 'Ba' },
  { ch: 'ف', nama: 'Fa' },
  { ch: 'ي', nama: 'Ya' },
  { ch: 'د', nama: 'Dal' },
  { ch: 'ش', nama: 'Syin' },
  { ch: 'ط', nama: 'Tha' },
  { ch: 'و', nama: 'Wau' },
  { ch: 'ج', nama: 'Jim' },
  { ch: 'ز', nama: 'Zai' },
  { ch: 'ق', nama: 'Qaf' },
  { ch: 'ل', nama: 'Lam' },
  { ch: 'ظ', nama: 'Zha' },
  { ch: 'ا', nama: 'Alif' },
  { ch: 'خ', nama: 'Kha' },
  { ch: 'م', nama: 'Mim' },
  { ch: 'ث', nama: 'Tsa' },
  { ch: 'س', nama: 'Sin' },
  { ch: 'ه', nama: 'He' },
  { ch: 'ت', nama: 'Ta' },
  { ch: 'ذ', nama: 'Dzal' },
  { ch: 'ح', nama: 'Ha' },
  { ch: 'ر', nama: 'Ra' },
  { ch: 'ص', nama: 'Shad' },
  { ch: 'غ', nama: 'Ghain' },
  { ch: 'ك', nama: 'Kaf' },
  { ch: 'ض', nama: 'Dhad' }
];

// Harakat: fathah (a), kasrah (i), dhammah (u)
const HARAKAT = [
  { nama: 'fathah', tanda: '\u064E' },
  { nama: 'kasrah', tanda: '\u0650' },
  { nama: 'dhammah', tanda: '\u064F' }
];

// Satu kelompok berisi 4 huruf (28 huruf jadi 7 kelompok)
const BATCHES = [];
for (let k = 0; k < HURUF.length; k += 4) {
  BATCHES.push(HURUF.slice(k, k + 4));
}

// Empat tahap untuk setiap kelompok huruf
const STAGES = [
  {
    nama: 'Kenal Huruf',
    deskripsi: 'Dengarkan bunyi hurufnya, lalu tap huruf yang kamu dengar.'
  },
  {
    nama: 'Bunyi A',
    deskripsi: 'Dengarkan bunyinya, lalu tap huruf dengan tanda di atas yang sama bunyinya.'
  },
  {
    nama: 'Bunyi I dan U',
    deskripsi: 'Tanda di bawah bunyinya i, tanda di depan bunyinya u. Dengarkan, lalu tap yang benar.'
  },
  {
    nama: 'Huruf Sambung',
    deskripsi: 'Lihat bentuk huruf di awal, tengah, akhir, atau berdiri sendiri. Tap bentuk yang diminta.'
  }
];

// Bentuk huruf sambung: ZWJ (U+200D) membuat huruf ikut tersambung ke sebelahnya.
// Huruf yang tidak bisa disambung ke huruf setelahnya tidak dipakai di tahap ini.
const ZWJ = '\u200D';
const TIDAK_SAMBUNG = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'];

const POSISI = [
  { nama: 'sendiri', frase: 'berdiri sendiri', bentuk: function (ch) { return ch; } },
  { nama: 'awal', frase: 'ada di awal kata', bentuk: function (ch) { return ch + ZWJ; } },
  { nama: 'tengah', frase: 'ada di tengah kata', bentuk: function (ch) { return ZWJ + ch + ZWJ; } },
  { nama: 'akhir', frase: 'ada di akhir kata', bentuk: function (ch) { return ZWJ + ch; } }
];


// Huruf yang bentuknya mirip dikelompokkan. Pilihan jawaban diambil dari
// kelompok lain, supaya anak tidak bingung membedakan huruf yang mirip.
// Contoh: fa dan qaf, atau ba, ta, tsa, nun, ya.
const MIRIP = [
  ['ب', 'ت', 'ث', 'ن', 'ي'],
  ['ج', 'ح', 'خ'],
  ['د', 'ذ', 'ر', 'ز'],
  ['س', 'ش', 'ص', 'ض'],
  ['ط', 'ظ'],
  ['ع', 'غ'],
  ['ف', 'ق'],
  ['ك', 'ل', 'م'],
  ['ه'],
  ['ا'],
  ['و']
];
