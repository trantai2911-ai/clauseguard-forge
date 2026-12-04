#!/usr/bin/env python3
"""Render 1920x1080 narrated demo video (`demo/clauseguard-demo-16x9.mp4`) for Codegeist 2026."""
import asyncio, html, re, shutil, subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DEMO_DIR = ROOT / "demo"
FRAMES_DIR = DEMO_DIR / "frames"
BUNDLED_FFMPEG = Path(r"D:\Projects\taihuteu-tiktok-studio\node_modules\ffmpeg-static\ffmpeg.exe")
CHROME_BIN = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

SLIDES = [
    {
        "title": "ClauseGuard for Jira & Confluence",
        "subtitle": "Atlassian Forge App, Rovo Legal Triage Agent & stdio MCP Server",
        "bullets": [
            "Built for Atlassian Codegeist 2026 — Apps for Business Teams + Rovo + MCP",
            "Scans vendor MSAs, AI DPAs & SOWs inside Jira tickets & Confluence pages",
            "14 deterministic commercial & AI contract red-flag rules (0 external deps)",
            "Generates balanced mutual/capped redline counter-clauses in one click",
            "Ships complete manifest.yml (rovo:agent, jira:issuePanel) + stdio MCP server",
        ],
        "badge": "CODEGEIST 2026 · LIVE SIMULATOR AVAILABLE",
        "accent": "#38bdf8",
    },
    {
        "title": "Why Legal & Procurement Teams Stall in Jira",
        "subtitle": "Manual vendor contract triage slows every SaaS & AI procurement ticket",
        "bullets": [
            "60–90 day silent auto-renewal locks trap Finance into unwanted annual spend",
            "Vendors slip in perpetual rights to train shared AI models on Jira & PII data",
            "Uncapped indemnity & unlimited liability fail enterprise insurance sign-off",
            "ClauseGuard flags exact excerpts deterministically — zero LLM hallucination",
            "Every red flag pairs immediately with market-standard fallback wording.",
        ],
        "badge": "BUILT FOR BUSINESS & LEGAL OPS",
        "accent": "#f59e0b",
    },
    {
        "title": "Live Triage Walkthrough (LEGAL-104 High-Risk MSA)",
        "subtitle": "Score 82/100 CRITICAL · 7 Red Flags Caught Instantly",
        "bullets": [
            "[CRITICAL] UNCAPPED_LIABILITY & AI_MODEL_TRAINING_RIGHTS detected",
            "[HIGH] ONE_SIDED_INDEMNITY, AUTO_RENEWAL_LOCK & NO_DPA_SUBPROCESSOR_NOTICE",
            "[HIGH] NO_DATA_EXPORT_DELETION (instant data wipe without JSON/CSV export)",
            "Rovo Agent executes 3 Forge actions & outputs Jira-ready Markdown triage table",
            "Balanced Control Enterprise MSA scores 0/100 LOW with zero false positives.",
        ],
        "badge": "ZERO HALLUCINATION · EXACT SNIPPET QUOTES",
        "accent": "#22c55e",
    },
    {
        "title": "6/6 Tests Passing — Forge Ready & MCP Compatible",
        "subtitle": "Run the interactive preview online or test locally with Node >=18",
        "bullets": [
            "node test/test-clauseguard.mjs -> ALL 6/6 TESTS PASS",
            "Verified manifest.yml (rovo:agent, jira:issuePanel, confluence:contentAction)",
            "node cli/clauseguard.mjs --mcp-smoke -> 3 stdio MCP tools verified",
            "Live Preview: https://trantai2911-ai.github.io/clauseguard-forge/",
            "GitHub MIT: https://github.com/trantai2911-ai/clauseguard-forge",
        ],
        "badge": "6/6 TESTS PASS · MIT OPEN SOURCE",
        "accent": "#38bdf8",
    },
]

NARRATION = (
    "Meet ClauseGuard for Jira and Confluence, an Atlassian Forge app, Rovo Legal Triage Agent, and MCP server built for Codegeist 2026. "
    "Procurement and legal operations teams lose days hunting through vendor contracts inside Jira tickets for uncapped liability, silent 90-day auto-renewal locks, or hidden clauses allowing vendors to train AI models on company data. "
    "ClauseGuard runs a deterministic 14-rule analyzer inside Forge Node 20 and Rovo, quoting exact flagged snippets and drafting balanced mutual fallback clauses in one click. "
    "On sample ticket LEGAL-104, ClauseGuard catches seven critical and high-risk clauses, scores 82 out of 100, and formats a ready-to-post Jira triage table with zero hallucinated text. "
    "Try the live interactive simulator on GitHub Pages or inspect our six automated tests today."
)

def render_slide_html(slide, idx, total):
    items = "\n".join(f"<li>{html.escape(b)}</li>" for b in slide["bullets"])
    accent = slide["accent"]
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0;}}
body{{width:1920px;height:1080px;overflow:hidden;background:radial-gradient(circle at 85% 15%,rgba(56,189,248,.16),transparent 45%),#080d16;color:#eef4ff;font-family:"Segoe UI",Inter,sans-serif;padding:58px;display:flex;}}
.frame{{flex:1;background:#10192b;border:2px solid #253652;border-radius:26px;border-top:10px solid {accent};padding:52px 66px;display:flex;flex-direction:column;justify-content:space-between;}}
.badge{{display:inline-block;padding:9px 20px;border-radius:999px;font-size:21px;font-weight:700;background:#162238;border:2px solid {accent};color:{accent};}}
h1{{font-size:54px;line-height:1.15;margin-top:22px;}}
.sub{{font-size:28px;color:#93a9c9;margin-top:10px;padding-bottom:22px;border-bottom:2px solid #253652;}}
ul{{list-style:none;margin-top:26px;display:grid;gap:18px;}}
li{{font-size:27px;line-height:1.32;background:#162238;border-left:6px solid {accent};padding:16px 22px;border-radius:12px;color:#e2e8f0;}}
.foot{{display:flex;justify-content:space-between;font-size:22px;color:#93a9c9;margin-top:20px;}}
.page{{color:{accent};font-weight:800;}}
</style></head><body><div class="frame"><div><span class="badge">{html.escape(slide["badge"])}</span><h1>{html.escape(slide["title"])}</h1><div class="sub">{html.escape(slide["subtitle"])}</div><ul>{items}</ul></div><div class="foot"><span>https://trantai2911-ai.github.io/clauseguard-forge/ | Atlassian Forge + Rovo + MCP</span><span class="page">{idx} / {total}</span></div></div></body></html>"""

def probe_duration(ff, p):
    r = subprocess.run([ff, "-i", str(p)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", r.stderr or "")
    return int(m.group(1))*3600 + int(m.group(2))*60 + float(m.group(3)) if m else 0.0

async def _tts(mp3, voice):
    c = edge_tts.Communicate(NARRATION, voice=voice, rate="+4%")
    n = 0
    with open(mp3, "wb") as f:
        async for ch in c.stream():
            if ch.get("type") == "audio":
                n += len(ch["data"]); f.write(ch["data"])
    return n

async def synth(mp3, ff):
    for v in ["en-US-GuyNeural", "en-US-AndrewMultilingualNeural"]:
        try:
            if await asyncio.wait_for(_tts(mp3, v), timeout=15.0) > 10000:
                print(f"[TTS OK] {v}"); return
        except Exception: await asyncio.sleep(1.0)
    wav = mp3.with_suffix(".wav")
    ps = f"Add-Type -AssemblyName System.Speech;$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;$s.SetOutputToWaveFile('{str(wav).replace(chr(39),chr(39)*2)}');$s.Speak('{NARRATION.replace(chr(39),chr(39)*2)}');$s.Dispose()"
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)
    subprocess.run([ff, "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True, capture_output=True)
    wav.unlink(missing_ok=True)

def main():
    DEMO_DIR.mkdir(parents=True, exist_ok=True); FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    ff = shutil.which("ffmpeg") or str(BUNDLED_FFMPEG)
    mp3, out = DEMO_DIR / "clauseguard-narration.mp3", DEMO_DIR / "clauseguard-demo-16x9.mp4"
    asyncio.run(synth(mp3, ff))
    per = max(4.0, (probe_duration(ff, mp3) + 1.0) / len(SLIDES))
    lines = []
    for i, sl in enumerate(SLIDES, 1):
        hf, png = FRAMES_DIR / f"slide_{i}.html", FRAMES_DIR / f"slide_{i}.png"
        hf.write_text(render_slide_html(sl, i, len(SLIDES)), encoding="utf-8")
        subprocess.run([CHROME_BIN, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1920,1080", f"--screenshot={png}", hf.as_uri()], check=True, capture_output=True)
        lines.extend([f"file '{png.as_posix()}'", f"duration {per:.2f}"])
    lines.append(f"file '{(FRAMES_DIR / f'slide_{len(SLIDES)}.png').as_posix()}'")
    ct = FRAMES_DIR / "slides.txt"; ct.write_text("\n".join(lines)+"\n", encoding="utf-8")
    subprocess.run([ff, "-y", "-f", "concat", "-safe", "0", "-i", str(ct), "-i", str(mp3), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out)], check=True, capture_output=True)
    mp3.unlink(missing_ok=True)
    print(f"[DEMO VIDEO OK] {out} ({out.stat().st_size} bytes, {probe_duration(ff, out):.1f}s)")

if __name__ == "__main__": main()
