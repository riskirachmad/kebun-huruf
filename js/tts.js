// Suara memakai Web Speech API bawaan perangkat (gratis, tanpa kunci).
// Untuk suara yang lebih bagus nanti, ganti isi speak() dengan file audio neural.

const TTS = (function () {
  const synth = window.speechSynthesis || null;
  let arVoice = null;
  let idVoice = null;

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

  // lang: 'ar' untuk huruf dan bunyi, 'id' untuk pujian dan pesan
  function speak(text, lang) {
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

  return { speak: speak };
})();
