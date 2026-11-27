import { LanguageCode } from '../types';
import { LANGUAGES } from '../i18n';

let cachedVoices: SpeechSynthesisVoice[] = [];
let speakTimer: ReturnType<typeof setTimeout> | null = null;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

function scoreVoice(voice: SpeechSynthesisVoice, targetLocale: string): number {
  const vLang = voice.lang.toLowerCase();
  const tLang = targetLocale.toLowerCase();
  const tBase = tLang.split('-')[0];
  const name = voice.name.toLowerCase();

  let score = 0;
  if (vLang === tLang) score += 100;
  else if (vLang.startsWith(tBase)) score += 60;
  else if (vLang.includes('-in') && tBase !== 'en') score += 15;
  else if (vLang.startsWith('en-in')) score += 10;
  else return -1;

  // Prefer smooth Neural / Natural / Google / Microsoft Online voices
  if (name.includes('natural') || name.includes('neural')) score += 50;
  if (name.includes('google')) score += 40;
  if (name.includes('online')) score += 30;
  if (name.includes('microsoft')) score += 20;
  if (!voice.localService) score += 10;

  return score;
}

export function getBestVoiceForLanguage(lang: LanguageCode): {
  voice: SpeechSynthesisVoice | null;
  locale: string;
  label: string;
} {
  const cfg = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[4];
  const targetLocale = cfg.speechLocale;
  const voices = refreshVoices();

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of voices) {
    const s = scoreVoice(v, targetLocale);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }

  return {
    voice: best,
    locale: targetLocale,
    label: best ? best.name.replace(/Microsoft |Google /g, '') : `Standard (${targetLocale})`,
  };
}

export function speakText(text: string, lang: LanguageCode = 'hi'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
  try {
    if (speakTimer) {
      clearTimeout(speakTimer);
      speakTimer = null;
    }
    window.speechSynthesis.cancel();

    const { voice, locale } = getBestVoiceForLanguage(lang);

    // Small 60ms delay after cancel() prevents Chrome/Edge from clipping the first syllable
    speakTimer = setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice?.lang || locale;
      if (voice) utterance.voice = voice;
      utterance.rate = 0.94;
      utterance.pitch = 1.02;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    }, 60);
  } catch {
    // Ignore speech synthesis errors in restricted environments
  }
}

export function buildVoiceConfirmation(
  lang: LanguageCode,
  customerName: string,
  amount: number,
  isUdhaar: boolean
): string {
  switch (lang) {
    case 'hi':
      return `${customerName} के खाते में ${amount} रुपये ${
        isUdhaar ? 'उधार' : 'भुगतान'
      } जोड़ दिए गए हैं।`;
    case 'te':
      return `${customerName} ఖాతాలో ${amount} రూపాయలు ${
        isUdhaar ? 'బాకీగా' : 'చెల్లింపుగా'
      } నమోదు చేయబడ్డాయి.`;
    case 'ta':
      return `${customerName} கணக்கில் ${amount} ரூபாய் ${
        isUdhaar ? 'கடனாக' : 'பணம் செலுத்தியதாக'
      } சேர்க்கப்பட்டது.`;
    case 'mr':
      return `${customerName} यांच्या खात्यात ${amount} रुपये ${
        isUdhaar ? 'उधार' : 'जमा'
      } नोंदवले आहेत.`;
    case 'en':
    default:
      return `Added ${amount} rupees ${
        isUdhaar ? 'udhaar' : 'payment'
      } to ${customerName}'s account.`;
  }
}

export function buildVoiceSampleGreeting(lang: LanguageCode): string {
  switch (lang) {
    case 'hi':
      return 'नमस्ते, बी-बिल वॉइस असिस्टेंट तैयार है। बोलिए, आज का बिल क्या है?';
    case 'te':
      return 'నమస్తే, బీ-బిల్ వాయిస్ అసిస్టెంట్ సిద్ధంగా ఉంది. చెప్పండి, ఏమి బిల్ చేయాలి?';
    case 'ta':
      return 'வணக்கம், பி-பில் குரல் உதவியாளர் தயாராக உள்ளது. சொல்லுங்கள், என்ன பில் செய்ய வேண்டும்?';
    case 'mr':
      return 'नमस्कार, बी-बिल व्हॉइस असिस्टंट तयार आहे. बोला, आजचे बिल काय आहे?';
    case 'en':
    default:
      return 'Namaste, B-Bill voice assistant is ready. Speak your bill or expense.';
  }
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startSpeechRecognition(
  lang: LanguageCode,
  onResult: (transcript: string, isFinal: boolean) => void,
  onError: (message: string) => void,
  onEnd: () => void
): () => void {
  const w = window as unknown as Record<string, unknown>;
  const SpeechRecognitionCtor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
    | (new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: (e: {
          results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
        }) => void;
        onerror: (e: { error: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      })
    | undefined;

  if (!SpeechRecognitionCtor) {
    onError(
      'Voice recognition is not supported in this browser/preview. Open in Chrome/Edge on localhost or type/tap a preset below.'
    );
    onEnd();
    return () => {};
  }

  // Stop any ongoing TTS so microphone captures cleanly
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // Ignore
  }

  const recognition = new SpeechRecognitionCtor();
  const cfg = LANGUAGES.find((l) => l.code === lang);
  recognition.lang = cfg?.speechLocale || 'hi-IN';
  recognition.interimResults = true;
  recognition.continuous = false;

  let latestTranscript = '';
  let didFinalize = false;

  recognition.onresult = (event) => {
    let combined = '';
    let isFinal = false;
    for (let i = 0; i < event.results.length; i++) {
      combined += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    latestTranscript = combined.trim();
    if (isFinal) didFinalize = true;
    if (latestTranscript) {
      onResult(latestTranscript, isFinal);
    }
  };

  recognition.onerror = (event) => {
    const errMap: Record<string, string> = {
      'not-allowed': 'Microphone permission denied. Please allow mic access in your browser.',
      'no-speech': 'No speech detected. Speak clearly closer to the mic and try again.',
      'audio-capture': 'No microphone found on this device.',
      network: 'Speech service needs internet in Chrome/Edge. Check connection or use presets.',
      'service-not-allowed': 'Speech recognition blocked by browser. Open http://localhost:5173/ in Chrome/Edge.',
    };
    onError(errMap[event.error] || `Mic error: ${event.error}`);
  };

  recognition.onend = () => {
    // Ensure interim transcript is finalized even if browser ends before isFinal
    if (latestTranscript && !didFinalize) {
      didFinalize = true;
      onResult(latestTranscript, true);
    }
    onEnd();
  };

  try {
    recognition.start();
  } catch {
    onError('Could not start microphone. Check browser mic permissions.');
    onEnd();
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // Ignore
    }
  };
}
