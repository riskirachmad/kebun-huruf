# Kebun Huruf

Game web belajar huruf hijaiyah untuk anak balita. Cukup tap.
Berjalan di HP, tablet, dan PC lewat browser, tanpa instalasi dan tanpa build.

## Cara menjalankan

Buka `index.html` di browser, atau pakai tombol Run di aplikasi.

## Isi permainan

- 28 huruf hijaiyah dalam urutan acak yang tetap (ditetapkan di `js/data.js`), dibagi 7 kelompok, masing-masing 4 huruf.
- Peta berbentuk jalur berkelok seperti Duolingo. Level berikutnya berwarna biru, yang selesai hijau, yang terkunci abu-abu. Setelah menjawab, bilah bawah muncul dengan tombol Lanjut.
- Tiap kelompok punya 4 level, masing-masing 4 soal: Kenal Huruf, Bunyi A (fathah), Bunyi I dan U (kasrah dan dhammah), dan Huruf Sambung (bentuk awal, tengah, akhir, sendiri).
- Pilihan jawaban diambil dari huruf yang bentuknya tidak mirip (misalnya fa tidak diberi pilihan qaf), supaya anak tidak bingung. Kalau jawabannya salah, jawaban yang benar ditandai hijau dan namanya disebut, jadi anak tetap belajar.
- Bintang: 3 jika tanpa salah, 2 jika satu salah, 1 jika selesai.
- Lencana: Pengenal Huruf, Pembaca Bunyi A, Pembaca Bunyi I dan U, Penyambung Huruf, Sempurna Masya Allah, dan Juara Kebun.
- Setelah 5 menit main, kelinci minta istirahat.
- Gaya penyemangat: Masya Allah, Subhanallah, Alhamdulillah. Ada hitungan hari berturut-turut (streak) yang naik saat menyelesaikan level.
- Progres disimpan di browser (localStorage).

## Suara

Huruf Arab memakai rekaman asli santri Pondok Tahfidz Yanbuul Qur'an Menawan Kudus, dari dataset `Reinjin/Pelafalan_Huruf_Hijaiyah` di Hugging Face (lisensi AFL-3.0). Workflow `.github/workflows/make-audio.yml` dan skrip `scripts/make_audio.py` mengunduh dataset, memilih satu rekaman untuk tiap huruf dan harakat, lalu menyimpannya sebagai `audio/<kode>.mp3` dan `audio/manifest.js`. Workflow jalan otomatis saat skrip diubah, atau manual lewat tab Actions > Run workflow.

Kalau file belum ada atau gagal diputar, game memakai suara Text-to-Speech dari iPhone (Web Speech API). Pujian dan pesan dalam bahasa Indonesia selalu memakai suara iPhone.

Kredit: dataset pelafalan huruf hijaiyah oleh Reinjin, rekaman santri MTS/MA Pondok Tahfidz Yanbuul Qur'an Menawan Kudus, lisensi AFL-3.0. https://huggingface.co/datasets/Reinjin/Pelafalan_Huruf_Hijaiyah

## Tampilan

Arah desain ada di `DESIGN.md`: palet tiga warna inti dan satu aksen, dial ENERGY 2 / RHYTHM 3 / MOTION 2, radius dan bayangan yang alasannya ditulis. Tampilannya dibuat dengan aturan antislop: kontras WCAG AA, fokus keyboard selalu terlihat, target sentuh minimal 48px, gerak berhenti saat HP memakai setelan kurangi gerakan, dan peta punya keadaan kosong serta pemberitahuan kalau browser memblokir penyimpanan.

Kelinci masih placeholder, belum ilustrasi asli.

## Mengubah isi

- Huruf, urutan, harakat, dan tahap: `js/data.js`.
- Logika level, soal, lencana, dan istirahat: `js/game.js`.
- Tampilan: `css/style.css`, arahnya `DESIGN.md`.

## Catatan

Urutan huruf diacak dan tidak mengikuti urutan buku Iqro.
Bentuk huruf sambung memakai karakter penyambung (ZWJ) dengan font Amiri, jadi tampilannya bergantung pada browser. Cek di HP.
