// ─────────────────────────────────────────────
// 🔊 소리 내어 읽기 — 브라우저에 들어 있는 음성 기능(speechSynthesis)을 써요.
// 설치도, API 키도 필요 없어요. 다만 기기마다 목소리가 달라요.
// ─────────────────────────────────────────────

export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

// 'en-US' → 같은 지역 목소리, 없으면 같은 언어('en') 목소리를 골라요.
export function pickVoice(voices, lang) {
  const want = String(lang || '').toLowerCase();
  const base = want.split('-')[0];
  const norm = (v) => String(v.lang || '').toLowerCase().replace('_', '-');
  return voices.find((v) => norm(v) === want)
    || voices.find((v) => norm(v).split('-')[0] === base)
    || null;
}

// 읽기 시작. 끝나거나 멈추면 onEnd를 불러요. 성공하면 true, 못 하면 이유를 담은 문자열.
export function speak(text, lang, { onEnd } = {}) {
  if (!canSpeak()) return '이 브라우저는 소리 듣기를 지원하지 않아요.';
  const synth = window.speechSynthesis;
  synth.cancel(); // 이전에 읽던 것은 멈춰요
  const u = new SpeechSynthesisUtterance(String(text || ''));
  u.lang = lang;
  u.rate = 0.9; // 처음 듣는 사람을 위해 조금 천천히
  const voice = pickVoice(synth.getVoices(), lang);
  if (voice) u.voice = voice;
  const done = () => onEnd?.();
  u.onend = done;
  u.onerror = done;
  synth.speak(u);
  // 목소리 목록이 비어 있지 않은데 맞는 언어가 없으면 알려 줘요 (그래도 읽기는 시도해요)
  if (!voice && synth.getVoices().length) return 'no-voice';
  return true;
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
