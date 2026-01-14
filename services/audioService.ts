let lastText: string | null = null;
let currentRate: number = 1.0;

/**
 * Pronunciation logic with click polling mode:
 * 1st click: 1.0x rate
 * 2nd click: 0.85x rate
 * 3rd click: 1.0x rate
 * Interrupts current playback immediately.
 */
export const speak = (text: string, rate?: number, lang: string = 'en-US', onEnd?: () => void): void => {
  if (!('speechSynthesis' in window)) {
    console.error('Speech synthesis not supported');
    return;
  }

  // Instant interruption of any ongoing speech to ensure zero delay
  window.speechSynthesis.cancel();

  // Polling rate logic: if clicking the same text, toggle between normal and slow
  if (rate === undefined) {
    if (lastText === text) {
      currentRate = currentRate === 1.0 ? 0.85 : 1.0;
    } else {
      currentRate = 1.0;
    }
  }

  const targetRate = rate !== undefined ? rate : currentRate;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = targetRate;

  // Voice selection
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => v.lang.includes('en-US') && v.name.includes('Google')) || 
                        voices.find(v => v.lang.includes('en-GB')) ||
                        voices[0];
  if (preferredVoice) utterance.voice = preferredVoice;

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  lastText = text;
  window.speechSynthesis.speak(utterance);
};

export const stopSpeech = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    lastText = null;
    currentRate = 1.0;
  }
};

export const isSpeaking = () => {
  return window.speechSynthesis.speaking;
};