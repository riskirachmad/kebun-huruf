// Suara Arab: pakai file audio hasil Piper di audio/ (lewat audio/manifest.json)
// kalau sudah ada. Kalau belum, pakai suara Text-to-Speech bawaan iPhone.
// Pujian dan pesan dalam bahasa Indonesia selalu memakai suara iPhone.

const TTS = (function () {
  const synth = window.speechSynthesis || null;
  let arVoice = null;
  let idVoice = null;
  let manifest = {};
  let player = null;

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

  fetch('audio/manifest.json')
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (m) { manifest = m; })
    .catch(function () { manifest = {}; });

  function stopFile() {
    if (player) {
      player.pause();
      player = null;
    }
  }

  function speakTts(text, lang) {
    if (!synth) return;
    stopFile();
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

  // lang: 'ar' untuk huruf dan bunyi, 'id' untuk pujian dan pesan
  function speak(text, lang) {
    if (lang !== 'id' && manifest[text]) {
      if (synth) synth.cancel();
      stopFile();
      player = new Audio('audio/' + manifest[text]);
      player.play().catch(function () { speakTts(text, lang); });
      return;
    }
    speakTts(text, lang);
  }

  return { speak: speak };
})();
