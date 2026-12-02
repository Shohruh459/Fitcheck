#!/usr/bin/env python3
"""Barcha mashqlar uchun o'zbekcha ovoz (Sardor) yaratadi: app/assets/voice/<id>.mp3.
Ishlatish (repo ildizidan):  cd app && npx tsx ../tools/export_exercises.ts > /tmp/ex.json && cd .. && python3 tools/gen_voice.py /tmp/ex.json
Matn tozalash qoidalari Video_montaj/CLAUDE.md ga mos: raqamlar so'z bilan, oʻ/gʻ/ʼ to'g'ri belgi bilan, chet so'zlar olib tashlanadi."""
import asyncio, hashlib, json, os, pathlib, re, sys
import edge_tts

VOICE = "uz-UZ-SardorNeural"
RATE = "-5%"
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "app" / "assets" / "voice"
OUT.mkdir(parents=True, exist_ok=True)

ONES = ["nol", "bir", "ikki", "uch", "toʻrt", "besh", "olti", "yetti", "sakkiz", "toʻqqiz"]
TENS = ["", "oʻn", "yigirma", "oʻttiz", "qirq", "ellik", "oltmish", "yetmish", "sakson", "toʻqson"]

def num_words(n: int) -> str:
    if n < 10: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000:
        h = "yuz" if n // 100 == 1 else ONES[n // 100] + " yuz"
        return h + ("" if n % 100 == 0 else " " + num_words(n % 100))
    return str(n)

# Faqat ingliz/begona nomlar: ovozda o'qilmaydi (qavs ichidan olib tashlanadi)
DROP_PAREN = {"hammer", "dips", "goblet", "RDL", "hip thrust", "dead bug", "bird dog", "crunch"}
MUSCLE = {"chest": "koʻkrak", "back": "orqa", "shoulders": "yelka", "biceps": "biceps", "triceps": "triceps",
          "quads": "son old", "hamstrings": "son orqa", "glutes": "dumba", "calves": "boldir", "core": "qorin va tana markazi"}

def fix_apostrophes(t: str) -> str:
    t = re.sub(r"([oOgG])['’‘ʼʻ]", lambda m: m.group(1) + "ʻ", t)   # oʻ, gʻ
    t = re.sub(r"(?<=[a-zA-Z])['’‘]", "ʼ", t)                          # ma'lumot -> maʼlumot (tutuq)
    return t

def normalize(t: str) -> str:
    t = re.sub(r"\(([^)]*)\)", lambda m: "" if m.group(1) in DROP_PAREN else ", " + m.group(1) + ",", t)
    t = re.sub(r"(\d+)\s*°", lambda m: num_words(int(m.group(1))) + " daraja", t)
    t = re.sub(r"(\d+)\s*[–-]\s*(\d+)", lambda m: num_words(int(m.group(1))) + "-" + num_words(int(m.group(2))), t)
    t = re.sub(r"\d+", lambda m: num_words(int(m.group(0))), t)
    t = fix_apostrophes(t)
    t = re.sub(r"\s+,", ",", t); t = re.sub(r",\s*,", ",", t); t = re.sub(r",\s*([.!?])", r"\1", t)
    t = re.sub(r"\s+([.,!?:])", r"\1", t)
    return re.sub(r"\s{2,}", " ", t).strip()

ORD = ["Birinchi", "Ikkinchi", "Uchinchi", "Toʻrtinchi"]

def script_for(e) -> str:
    parts = [e["nameUz"] + ".", f"Asosiy mushak: {MUSCLE[e['muscle']]}.", "Qanday bajariladi."]
    for i, s in enumerate(e["stepsUz"]): parts.append(f"{ORD[i]}: {s}")
    if e["mistakesUz"]:
        parts.append("Keng uchraydigan xatolar.")
        parts += e["mistakesUz"]
    return normalize(" ".join(parts))

EXTRA = {"dam_tugadi": "Dam tugadi. Keyingi setni boshlang."}

async def synth(text: str, out: pathlib.Path):
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, VOICE, rate=RATE, proxy=os.environ.get("HTTPS_PROXY")).save(str(out))
            if out.stat().st_size > 1000: return
        except Exception as ex:
            print("  retry", attempt + 1, type(ex).__name__)
        await asyncio.sleep(2 * (attempt + 1))
    raise SystemExit(f"Ovoz yaratilmadi: {out.name}")

async def main():
    exs = json.load(open(sys.argv[1], encoding="utf-8"))
    texts = {e["id"]: script_for(e) for e in exs}
    texts.update({k: normalize(v) for k, v in EXTRA.items()})
    manifest_path = OUT / "texts.json"
    old = json.load(open(manifest_path, encoding="utf-8")) if manifest_path.exists() else {}
    for k, t in texts.items():
        f = OUT / f"{k}.mp3"
        h = hashlib.sha1((VOICE + RATE + t).encode()).hexdigest()
        if f.exists() and old.get(k, {}).get("hash") == h:
            continue
        print("->", k); await synth(t, f)
        old[k] = {"hash": h, "text": t}
    for k in list(old):
        if k not in texts: old.pop(k)
    json.dump(old, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    lines = ["// Avtomatik yaratilgan (tools/gen_voice.py). Qo'lda o'zgartirmang.", "export const VOICE: Record<string, any> = {"]
    for k in sorted(texts): lines.append(f"  {k}: require('../../assets/voice/{k}.mp3'),")
    lines.append("};")
    (ROOT / "app" / "src" / "data" / "voice.ts").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("tayyor:", len(texts))

asyncio.run(main())
