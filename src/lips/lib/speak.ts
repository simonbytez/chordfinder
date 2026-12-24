// The browser's own voices, saying the bad lip reading while it plays.
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

const PITCHES = [0.75, 1.45, 1.05, 0.5, 1.8, 1.2];

/** Says something in about as long as the person's mouth moves. `who` picks a voice and keeps to it. */
export function say(text: string, who: number, seconds: number) {
  const words = new SpeechSynthesisUtterance(text);
  const language = (navigator.language || "en").slice(0, 2);
  const voices = speechSynthesis.getVoices();
  const near = voices.filter((v) => v.lang.startsWith(language));
  const voice = near.length ? near[who % near.length] : voices[0];
  if (voice) words.voice = voice;
  words.pitch = PITCHES[who % PITCHES.length];
  // Voices say about 15 letters a second at their normal rate
  words.rate = Math.min(2, Math.max(0.8, text.length / 15 / Math.max(0.5, seconds)));
  speechSynthesis.cancel();
  speechSynthesis.speak(words);
}

export const hush = () => { if (canSpeak()) speechSynthesis.cancel(); };
