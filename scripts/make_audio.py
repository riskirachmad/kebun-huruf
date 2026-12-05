# Membuat file audio Arab untuk game Kebun Huruf memakai suara Piper
# (ar_JO-clartts-medium). Dijalankan oleh .github/workflows/make-audio.yml.
#
# Huruf diambil dari js/data.js supaya selalu sama dengan game.
# Hasil: audio/<kode-unicode>.mp3 dan audio/manifest.json (teks -> nama file).
import json
import os
import re
import subprocess
import wave

from piper_tts import PiperVoice, SynthesisConfig

MODEL = 'models/ar_JO-clartts-medium.onnx'
OUT = 'audio'
TANDA = ['\u064E', '\u0650', '\u064F']  # fathah, kasrah, dhammah

with open('js/data.js', encoding='utf-8') as f:
    huruf = re.findall(r"ch: '(.)'", f.read())
assert len(huruf) == 28, 'jumlah huruf di js/data.js tidak 28'

# Huruf sendiri, lalu tiap huruf dengan fathah, kasrah, dan dhammah
texts = []
for h in huruf:
    texts.append(h)
    for t in TANDA:
        texts.append(h + t)

os.makedirs(OUT, exist_ok=True)
voice = PiperVoice.load(MODEL)
# Nilai inferensi yang direkomendasikan di MODEL_CARD, dibuat sedikit lebih lambat untuk anak
cfg = SynthesisConfig(length_scale=1.2, noise_scale=0.5, noise_w_scale=0.333)

manifest = {}
for text in texts:
    name = '-'.join('%04x' % ord(c) for c in text) + '.mp3'
    manifest[text] = name
    path = os.path.join(OUT, name)
    if os.path.exists(path):
        continue
    wav = path + '.wav'
    with wave.open(wav, 'wb') as wf:
        voice.synthesize_wav(text, wf, syn_config=cfg)
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-i', wav,
         '-codec:a', 'libmp3lame', '-b:a', '64k', path],
        check=True)
    os.remove(wav)

with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

print('Selesai: %d file audio' % len(texts))
