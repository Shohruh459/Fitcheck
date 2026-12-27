#!/usr/bin/env python3
"""O'zbekcha trener ovozi: Gapiring Large v2 (CC BY 4.0, islomov/gapi-uz-gapiring-v2), erkak ovozi m1.
Har bir fayl o'zbekcha nutqni taniydigan model bilan tekshiriladi; matndan uzoqlashsa, boshqa urug' (seed) bilan qayta yoziladi.
  pip install gapiring "tokenizers==0.22.2" soundfile torch transformers
  cd app && npx tsx ../tools/export_voice_texts.ts > /tmp/voice.json && cd .. && python3 tools/gen_voice.py /tmp/voice.json [bo'lak/jami]
Matn o'zgargan fayllargina qayta yoziladi."""
import difflib, hashlib, json, pathlib, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
import torch; torch.set_num_threads(2)
from gapiring import Gapiring
from transformers import AutoModelForCTC, AutoProcessor

ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / "app/assets/voice"; OUT.mkdir(parents=True, exist_ok=True)
part, total = map(int, (sys.argv[2] if len(sys.argv) > 2 else "0/1").split("/"))
texts = json.load(open(sys.argv[1], encoding="utf-8")); man = OUT / ("qc.json" if total == 1 else f"qc{part}.json"); qc = json.load(open(man)) if man.exists() else {}
tts = Gapiring(); ASR = "sarahai/uzbek-stt-3"; proc = AutoProcessor.from_pretrained(ASR); asr = AutoModelForCTC.from_pretrained(ASR).eval()
plain = lambda s: re.sub(r"\s+", " ", re.sub(r"[^a-z ]", "", s.replace("[UNK]", "").lower().replace("-", " "))).strip()

def hear(wav, sr):
    w = np.interp(np.arange(0, len(wav), sr / 16000), np.arange(len(wav)), wav).astype("float32")
    with torch.no_grad(): return proc.batch_decode(asr(proc(w, sampling_rate=16000, return_tensors="pt").input_values).logits.argmax(-1))[0]
def missing(text, heard):
    """Matndagi eshitilmagan so'zlar."""
    h = plain(heard).split(); hj = "".join(h)
    return [w for w in plain(text).split() if len(w) > 3 and w not in hj and not difflib.get_close_matches(w, h, 1, 0.72)]

for k, t in [x for i, x in enumerate(sorted(texts.items())) if i % total == part]:
    mp3 = OUT / f"{k}.mp3"; h = hashlib.sha1(("v2-large-m1|" + t).encode()).hexdigest()[:12]
    if mp3.exists() and qc.get(k, {}).get("hash") == h: continue
    best = None
    for seed in range(1, 6):
        with tempfile.NamedTemporaryFile(suffix=".wav") as f:
            tts.save(f.name, t, voice="m1", role="assistant", manner="cheerful" if k[:2] in ("n_",) or k in ("p_finish", "p_last_set") else "warm", seed=seed); wav, sr = sf.read(f.name)
        heard = hear(wav, sr); r = difflib.SequenceMatcher(None, plain(t), plain(heard), autojunk=False).ratio(); miss = missing(t, heard); score = r - 0.03 * len(miss)
        if best is None or score > best[0]: best = (score, r, miss, heard, wav, sr, seed)
        if (r > 0.93 and not miss) or (k.startswith("n_") and r > 0.8): break
    _, r, miss, heard, wav, sr, seed = best
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, wav, sr)
        trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f.name, "-af", trim + "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "24000", "-ac", "1", "-b:a", "48k", str(mp3)], check=True)
    qc[k] = dict(hash=h, text=t, heard=heard, match=round(r, 3), missing=miss, seed=seed, sec=round(len(wav) / sr, 1)); json.dump(qc, open(man, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(k, seed, round(r, 3), miss, flush=True)
