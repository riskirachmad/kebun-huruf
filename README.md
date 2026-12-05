# Kebun Huruf

Game web belajar huruf hijaiyah untuk anak balita. Cukup tap.
Berjalan di HP, tablet, dan PC lewat browser, tanpa instalasi dan tanpa build.

## Cara menjalankan

Buka `index.html` di browser, atau pakai tombol Run di aplikasi.

## Isi permainan

- 28 huruf hijaiyah dalam urutan acak yang tetap (ditetapkan di `js/data.js`), dibagi 7 kelompok, masing-masing 4 huruf.
- Peta berbentuk jalur berkelok seperti Duolingo. Level berikutnya berwarna biru, yang selesai hijau, yang terkunci abu-abu. Setelah menjawab, bilah bawah muncul dengan tombol Lanjut.
- Tiap kelompok punya 4 level, masing-masing 4 soal: Kenal Huruf, Bunyi A (fathah), Bunyi I dan U (kasrah dan dhammah), dan Huruf Sambung (bentuk awal, tengah, akhir, sendiri).
- Bintang: 3 jika tanpa salah, 2 jika satu salah, 1 jika selesai.
- Lencana: Pengenal Huruf, Pembaca Bunyi A, Pembaca Bunyi I dan U, Penyambung Huruf, Sempurna Masya Allah, dan Juara Kebun.
- Setelah 5 menit main, kelinci minta istirahat.
- Gaya penyemangat: Masya Allah, Subhanallah, Alhamdulillah. Ada hitungan hari berturut-turut (streak) yang naik saat menyelesaikan level.
- Progres disimpan di browser (localStorage).

## Suara

Huruf Arab memakai file di folder `audio/`. File ini dibuat dengan suara Piper `ar_JO-clartts-medium` oleh GitHub Actions (`.github/workflows/make-audio.yml`, skrip `scripts/make_audio.py`). Workflow jalan otomatis saat skrip diubah, atau manual lewat tab Actions > Run workflow. Hasilnya di-commit ke `audio/`.

Kalau file belum ada, game memakai suara Text-to-Speech dari iPhone (Web Speech API). Pujian dan pesan dalam bahasa Indonesia selalu memakai suara iPhone.

Kredit suara: `ar_JO-clartts-medium` dari Piper (rhasspy/piper-voices). Dataset: clartts.com, lisensi CC BY 4.0. Dilatih dari basis rdh (CC0).

## Mengubah isi

- Huruf, urutan, harakat, dan tahap: `js/data.js`.
- Logika level, soal, lencana, dan istirahat: `js/game.js`.
- Tampilan: `css/style.css`.

## Catatan

Urutan huruf diacak dan tidak mengikuti urutan buku Iqro.
Bentuk huruf sambung memakai karakter penyambung (ZWJ) dengan font Amiri, jadi tampilannya bergantung pada browser. Cek di HP.
