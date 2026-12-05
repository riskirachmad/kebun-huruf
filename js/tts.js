// Suara Arab: rekaman asli santri di folder audio/ (daftar filenya di
// audio/manifest.js). Kalau file belum ada atau gagal diputar, pakai
// Text-to-Speech bawaan iPhone.
// Pujian dan pesan dalam bahasa Indonesia selalu memakai suara iPhone.

const TTS = (function () {
  const synth = window.speechSynthesis || null;
  const files = window.AUDIO_FILES || {};
  // Satu pemutar dipakai terus, supaya iPhone mengizinkan suaranya
  const player = new Audio();
  let arVoice = null;
  let idVoice = null;
  let cadangan = null;
  // Naikkan angkanya kalau file audio diganti, supaya browser tidak
  // memutar file lama yang masih tersimpan di cache.
  const VERSI = 4;

  player.preload = 'auto';
  player.setAttribute('playsinline', '');

  function pickVoice(voices, prefix) {
    const list = voices.filter(function (v) {
      return v.lang && v.lang.toLowerCase().indexOf(prefix) === 0;
    });
    return (
      list.find(function (v) { return /neural|natural|premium|enhanced/i.test(v.name); }) ||
      list.find(function (v) { return /google/i.test(v.name); }) ||
      list[0] ||
      null
    );
  }

  function loadVoices() {
    if (!synth) return;
    const voices = synth.getVoices();
    arVoice = pickVoice(voices, 'ar');
    idVoice = pickVoice(voices, 'id');
  }

  if (synth) {
    loadVoices();
    synth.onvoiceschanged = loadVoices;
  }

  function speakTts(text, lang) {
    if (!synth) return;
    const isArabic = lang !== 'id';
    const u = new SpeechSynthesisUtterance(text);
    u.lang = isArabic ? 'ar-SA' : 'id-ID';
    const voice = isArabic ? arVoice : idVoice;
    if (voice) u.voice = voice;
    u.rate = isArabic ? 0.7 : 0.95;
    u.pitch = 1.1;
    synth.cancel();
    synth.speak(u);
  }

  function gagal() {
    if (!cadangan) return;
    const f = cadangan;
    cadangan = null;
    f();
  }

  // Rekaman asli diputar dulu. Kalau filenya tidak ada atau iPhone
  // menolak memutarnya, suara pindah ke Text-to-Speech.
  function speakFile(name, text, lang) {
    if (synth) synth.cancel();
    cadangan = function () { speakTts(text, lang); };
    player.src = 'audio/' + name + '?v=' + VERSI;
    player.currentTime = 0;
    const p = player.play();
    if (p && p.catch) {
      p.catch(function () { gagal(); });
    }
  }

  player.addEventListener('error', function () { gagal(); });

  // lang: 'ar' untuk huruf dan bunyi, 'id' untuk pujian dan pesan
  function speak(text, lang) {
    const name = lang !== 'id' ? files[text] : null;
    if (name) {
      speakFile(name, text, lang);
      return;
    }
    player.pause();
    speakTts(text, lang);
  }

  return { speak: speak };
})();
