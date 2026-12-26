import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { VOICE } from './data/voice';
import { get } from './store';

let cur: AudioPlayer | null = null, queue: string[] = [], timer: ReturnType<typeof setTimeout> | undefined;
setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {}); // foydalanuvchi musiqasi to'xtamaydi, pasayadi
export function stopVoice() { queue = []; clearTimeout(timer); if (cur) { try { cur.remove(); } catch { /* allaqachon yopilgan */ } cur = null; } }
function next() {
  const id = queue.shift(); if (cur) { try { cur.remove(); } catch { /* */ } cur = null; } if (!id) return;
  const p = createAudioPlayer(VOICE[id]); cur = p; let done = false; const end = () => { if (!done && cur === p) { done = true; next(); } };
  p.addListener('playbackStatusUpdate', (s) => { if (s.didJustFinish) end(); }); p.play();
}
/** Trener ovozi. Oldingi gap to'xtatiladi; bir nechta id ketma-ket aytiladi. */
export function say(...ids: string[]) { if (!get().settings.voice) return; stopVoice(); queue = ids.filter((i) => VOICE[i]); next(); }
/** Foydalanuvchi o'zi so'raganda sozlamadan qat'i nazar o'ynaydi. */
export function sayAlways(...ids: string[]) { stopVoice(); queue = ids.filter((i) => VOICE[i]); next(); }
