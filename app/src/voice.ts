import { AudioPlayer, createAudioPlayer } from 'expo-audio';
import { VOICE } from './data/voice';

let current: AudioPlayer | null = null;

export function stopVoice() {
  if (current) { try { current.remove(); } catch {} current = null; }
}

/** Oldindan yozilgan o'zbekcha ovozni (Sardor) o'ynatadi. Internet kerak emas. */
export function playVoice(id: string) {
  const src = VOICE[id];
  if (!src) return;
  stopVoice();
  current = createAudioPlayer(src);
  current.play();
}
