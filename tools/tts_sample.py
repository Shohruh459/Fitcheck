#!/usr/bin/env python3
"""edge-tts (Microsoft neyron ovozi) proksi orqali. Ishlatish: tts_sample.py matn.txt out.mp3 [ovoz]"""
import asyncio, os, pathlib, sys, edge_tts
text = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8").strip()
voice = sys.argv[3] if len(sys.argv) > 3 else "uz-UZ-SardorNeural"
proxy = os.environ.get("HTTPS_PROXY")
asyncio.run(edge_tts.Communicate(text, voice, rate="-5%", proxy=proxy).save(sys.argv[2]))
print("OK", sys.argv[2], os.path.getsize(sys.argv[2]))
