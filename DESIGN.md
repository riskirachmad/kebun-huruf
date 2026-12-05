# Kebun Huruf: DESIGN.md

Arah desain game belajar huruf hijaiyah untuk anak balita. Dokumen ini
ditulis agen atas permintaan pemilik, jadi arahnya masih bisa diganti pemilik.
Kalau arah berubah, ganti isi dokumen ini, bukan kodenya.

## Untuk siapa

Anak 3 sampai 6 tahun, didampingi orang tua atau guru, di HP atau tablet.
Anak belum bisa membaca teks panjang, jadi petunjuk utama berupa suara dan
huruf besar. Satu tangan memegang HP, satu jari mengetuk.

## Kepribadian

Taman pagi yang hangat dan sabar. Gamenya tidak menghukum, tidak mengejar
waktu, dan tidak membuat anak merasa gagal. Kelinci sebagai pemandu masih
placeholder sampai ada ilustrasi asli.

## Dial

ENERGY 2 / RHYTHM 3 / MOTION 2

- ENERGY 2: ramah dan jelas. Bukan setenang situs pemerintahan, bukan juga
  seheboh portofolio agensi.
- RHYTHM 3: peta, level, dan layar selesai sengaja beda susunannya, supaya
  anak tidak melihat halaman yang sama terus.
- MOTION 2: hanya gerak yang menjelaskan sesuatu (level berikutnya berdenyut,
  jawaban benar berubah warna). Tidak ada gerak hiasan.

## Palet

Tiga warna inti dan satu aksen:

- Langit pagi `#d9f0ff`: latar atas, tenang, tidak menarik perhatian.
- Daun `#2f7d3a`: aksi utama dan level selesai. Alasan: hijau kebun, dan
  kontras dengan teks putih 4,6:1.
- Krem jerami `#fff6e5`: permukaan kartu, hangat, tidak menyilaukan.
- Aksen wortel `#c94f16`: satu-satunya warna terang, hanya untuk hal yang
  harus dilihat anak sekarang (nama tahap, huruf besar, tombol mulai).

Warna lain hanya status: biru `#0f5e85` untuk level berikutnya, teal `#137a70`
untuk jawaban benar, merah `#a81616` untuk pesan salah, emas `#8f5a00` untuk
bintang. Satu satunya gradasi adalah langit ke rumput, karena itu identitas
taman.

## Tipografi

- Teks Latin: system-ui, karena tidak menambah unduhan dan mengikuti huruf
  bawaan HP anak.
- Huruf Arab: Amiri, karena bentuk huruf hijaiyah dan sambungnya jelas untuk
  anak yang sedang belajar membedakan huruf.
- Ukuran: huruf soal 72px, huruf pilihan 72px, petunjuk minimal 16px. Tidak
  ada teks di bawah 14px.

## Bentuk dan jarak

- Radius: 12px untuk label kecil, 18px untuk tombol, 28px untuk kartu, dan
  lingkaran penuh hanya untuk titik level di peta. Alasannya: tombol terasa
  bisa ditekan, kartu terasa satu kelompok, peta terasa jalur.
- Bayangan: `0 5px 0` di bawah tombol dan kartu, supaya terasa seperti
  tombol fisik yang turun saat ditekan. Tidak ada bayangan lembut mengambang.
- Jarak kelipatan 8px, dan satu layar satu fokus: hal yang harus dikerjakan
  anak sekarang.

## Motif identitas

Jalur berkelok di peta. Jalur itu satu satunya hiasan, dan anak membacanya
sebagai perjalanan dari level ke level.

## Yang tidak dipakai

- Tidak ada teks Inggris, tidak ada istilah teknis, tidak ada angka tanpa arti.
- Tidak ada papan peringkat, tidak ada nyawa, tidak ada waktu habis.
- Tidak ada animasi yang tidak menjelaskan sesuatu.
