# Membuat file audio huruf hijaiyah untuk game Kebun Huruf dari rekaman asli
# santri Pondok Tahfidz Yanbuul Qur'an Menawan Kudus. Sumbernya dataset
# Reinjin/Pelafalan_Huruf_Hijaiyah di Hugging Face (lisensi AFL-3.0).
# Dijalankan oleh .github/workflows/make-audio.yml.
#
# Huruf diambil dari js/data.js supaya selalu sama dengan game.
# Hasil: audio/<kode-unicode>.mp3, audio/manifest.json, audio/manifest.js.
import json
import os
import re
import shutil
import subprocess
import zipfile

OUT = 'audio'
ZIP = 'dataset.zip'
TMP = 'tmp-audio'
TANDA = ['\u064E', '\u0650', '\u064F']  # fathah, kasroh, dommah
EXT = ('.wav', '.mp3', '.ogg', '.flac', '.m4a', '.opus')

# Kelas 1 sampai 84 di dataset: tiap huruf tiga harakat, urut hijaiyah
URUTAN = ['\u0627', '\u0628', '\u062A', '\u062B', '\u062C', '\u062D',
          '\u062E', '\u062F', '\u0630', '\u0631', '\u0632', '\u0633',
          '\u0634', '\u0635', '\u0636', '\u0637', '\u0638', '\u0639',
          '\u063A', '\u0641', '\u0642', '\u0643', '\u0644', '\u0645',
          '\u0646', '\u0647', '\u0648', '\u064A']

with open('js/data.js', encoding='utf-8') as f:
    huruf = re.findall(r"ch: '(.)'", f.read())
assert len(huruf) == 28, 'jumlah huruf di js/data.js tidak 28'
assert sorted(huruf) == sorted(URUTAN), 'huruf di js/data.js beda dengan daftar'


def to_mp3(src, dst):
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-i', src,
         '-codec:a', 'libmp3lame', '-b:a', '64k', '-ac', '1', dst],
        check=True)


shutil.rmtree(TMP, ignore_errors=True)
with zipfile.ZipFile(ZIP) as z:
    z.extractall(TMP)

# Tiap rekaman ada di folder bernomor kelas, misalnya "01. alif_fathah".
# Diambil satu rekaman per kelas: yang ukurannya di tengah, supaya tidak
# terpilih rekaman yang paling panjang atau paling pendek.
per_kelas = {}
for root, _, names in os.walk(TMP):
    for n in names:
        if not n.lower().endswith(EXT):
            continue
        path = os.path.join(root, n)
        rel = os.path.relpath(path, TMP)
        m = re.search(r'(?:^|[/\\])(\d{2})\.', rel)
        if not m:
            continue
        no = int(m.group(1))
        if not 1 <= no <= 84:
            continue
        per_kelas.setdefault(no, []).append((os.path.getsize(path), path))

hilang = [n for n in range(1, 85) if n not in per_kelas]
assert not hilang, 'kelas tidak ketemu di dataset: %s' % hilang

os.makedirs(OUT, exist_ok=True)
manifest = {}

for no in range(1, 85):
    h = URUTAN[(no - 1) // 3]
    t = (no - 1) % 3
    daftar = sorted(per_kelas[no])
    src = daftar[len(daftar) // 2][1]

    # Huruf sendiri memakai rekaman fathah, jadi bunyinya "ba", "ta", bukan
    # nama hurufnya. Sama seperti latihan di buku Iqro.
    if t == 0:
        nama = '%04x.mp3' % ord(h)
        manifest[h] = nama
        to_mp3(src, os.path.join(OUT, nama))

    nama = '%04x-%04x.mp3' % (ord(h), ord(TANDA[t]))
    manifest[h + TANDA[t]] = nama
    to_mp3(src, os.path.join(OUT, nama))

with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

with open(os.path.join(OUT, 'manifest.js'), 'w', encoding='utf-8') as f:
    f.write('// Dibuat otomatis oleh scripts/make_audio.py. Jangan diubah manual.\n')
    f.write('// Daftar file rekaman untuk tiap huruf dan harakat di folder audio/.\n')
    f.write('const AUDIO_FILES = ' +
            json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n')

shutil.rmtree(TMP, ignore_errors=True)
print('Selesai: %d file audio' % len(manifest))
