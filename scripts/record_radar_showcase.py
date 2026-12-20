#!/usr/bin/env python3
"""Record a ~44.5s 1920x1080 30fps Showcase Video for OpenUI Radar (Track 02: Application + Monid):
- 0:00 - 0:03.8: Gemini 3D Glass Radar Intro
- 0:03.8 - 0:38.8: Real Live Chromium 1080p Capture (Linear War-Room -> Jira Zero-Chat Teardown Drill-Down -> Interactive ARR Slider + mergeStatements() Strategy Pivot -> Monid Wallet Modal -> Live Custom Domain Audit 'stripe.com')
- 0:38.8 - 0:44.8: Closing Showcase Card
Muxed with a warm 48 kHz stereo minimal glass-pulse ambient soundtrack.
"""

import glob
import math
import os
from pathlib import Path
import signal
import subprocess
import time
import urllib.request
import wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path("/home/boxd/openui-radar")
OUT_DIR = ROOT / "showcase_out"
OUT_DIR.mkdir(parents=True, exist_ok=True)
FONTS_DIR = Path("/home/boxd/openui-blender/dist/fonts")
FONTS_DIR.mkdir(parents=True, exist_ok=True)

W, H = 1920, 1080
FPS = 30
SR = 48000

EMERALD = (16, 185, 129)
EMERALD_HI = (110, 231, 183)
INDIGO = (99, 102, 241)
INDIGO_HI = (199, 210, 254)
WHITE = (248, 250, 252)
MUTED = (203, 213, 225)


def ensure_fonts() -> dict[str, str]:
    urls = {
        "display": "https://github.com/google/fonts/raw/main/ofl/plusjakartasans/PlusJakartaSans%5Bwght%5D.ttf",
        "mono": "https://github.com/google/fonts/raw/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
    }
    fb = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    fb_m = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
    out = {}
    for k, u in urls.items():
        fp = FONTS_DIR / f"radar_{k}.ttf"
        if not fp.exists():
            try:
                urllib.request.urlretrieve(u, fp)
            except Exception:
                pass
        out[k] = str(fp) if fp.exists() else (fb_m if k == "mono" else fb)
    return out


def ease_out_cubic(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def smoothstep(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return x * x * (3.0 - 2.0 * x)


def generate_executive_soundtrack(wav_path: Path, duration_s: float) -> None:
    """Warm E-major-9 minimal glass marimba + lush analog pad stereo soundtrack."""
    n = int(duration_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    # Chord progression in E major 9 / C#m9 / Amaj9 / B6 (4 bars each @ 108 BPM)
    chords = [
        [164.81, 207.65, 246.94, 311.13, 369.99],  # Emaj9
        [138.59, 164.81, 207.65, 246.94, 311.13],  # C#m9
        [110.00, 164.81, 207.65, 246.94, 329.63],  # Amaj9
        [123.47, 185.00, 207.65, 246.94, 329.63],  # B6/9
    ]
    seg_len = duration_s / 6.0
    for seg_idx in range(6):
        c_freqs = chords[seg_idx % len(chords)]
        i0 = int(seg_idx * seg_len * SR)
        i1 = min(n, int((seg_idx + 1.15) * seg_len * SR))
        if i1 <= i0:
            continue
        lt = np.arange(i1 - i0, dtype=np.float64) / SR
        seg_dur = (i1 - i0) / SR
        env = np.minimum(1.0, lt / 0.8) * np.minimum(1.0, (seg_dur - lt) / 0.9)
        for idx, f in enumerate(c_freqs):
            det = 1.0 + 0.0018 * np.sin(2 * math.pi * (0.28 + idx * 0.11) * lt)
            s_l = np.sin(2 * math.pi * f * det * lt) + 0.25 * np.sin(4 * math.pi * f * lt)
            s_r = np.sin(2 * math.pi * f * (2.0 - det) * lt + 0.35) + 0.25 * np.sin(4 * math.pi * f * lt + 0.2)
            left[i0:i1] += s_l * env * 0.048
            right[i0:i1] += s_r * env * 0.048

    # Gentle glass pulse arpeggio (108 BPM eighth notes = 0.277s)
    arp_notes = [329.63, 369.99, 415.30, 493.88, 622.25, 493.88, 415.30, 369.99]
    step_s = 60.0 / 108.0 / 2.0
    total_steps = int(duration_s / step_s)
    for st in range(total_steps):
        i0 = int(st * step_s * SR)
        plen = min(int(0.42 * SR), n - i0)
        if plen <= 64:
            break
        pt = np.arange(plen, dtype=np.float64) / SR
        f = arp_notes[st % len(arp_notes)]
        penv = np.exp(-pt * 9.5) * np.minimum(1.0, pt / 0.005)
        tone = (np.sin(2 * math.pi * f * pt) + 0.3 * np.sin(6 * math.pi * f * pt) * np.exp(-pt * 24)) * penv * 0.055
        pan = 0.3 + 0.4 * ((st % 4) / 3.0)
        left[i0 : i0 + plen] += tone * (1.0 - pan * 0.45)
        right[i0 : i0 + plen] += tone * (0.55 + pan * 0.45)

    # Smooth master fade-in / fade-out
    master_env = np.minimum(1.0, t / 0.6) * np.minimum(1.0, (duration_s - t) / 1.2)
    left *= master_env
    right *= master_env

    stereo = np.empty((n, 2), dtype=np.int16)
    stereo[:, 0] = np.clip(left * 32767, -30000, 30000).astype(np.int16)
    stereo[:, 1] = np.clip(right * 32767, -30000, 30000).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo.tobytes())


def render_intro_and_banner(intro_mp4: Path, banner_jpg: Path, hero_jpg: Path, fonts: dict[str, str]) -> None:
    total_f = 114  # 3.8s @ 30fps
    base_img = Image.open(hero_jpg).convert("RGB").resize((2160, 1215), Image.Resampling.LANCZOS)
    f_eye = ImageFont.truetype(fonts["mono"], 20)
    f_title = ImageFont.truetype(fonts["display"], 82)
    f_sub = ImageFont.truetype(fonts["display"], 29)
    f_pill = ImageFont.truetype(fonts["mono"], 19)

    ff = subprocess.Popen(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
            str(intro_mp4),
        ],
        stdin=subprocess.PIPE,
    )

    for i in range(total_f):
        t = i / (total_f - 1)
        ox = int(110 + 55 * smoothstep(t))
        oy = int(55 - 18 * smoothstep(t))
        frame = base_img.crop((ox, oy, ox + W, oy + H)).convert("RGBA")

        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for x in range(0, 1140, 4):
            al = int(210 * ((1.0 - x / 1140.0) ** 1.45))
            d.rectangle([x, 0, x + 4, H], fill=(7, 11, 20, al))

        a1 = ease_out_cubic((t - 0.05) / 0.25)
        a2 = ease_out_cubic((t - 0.14) / 0.28)
        a3 = ease_out_cubic((t - 0.24) / 0.28)
        a4 = ease_out_cubic((t - 0.34) / 0.28)

        lx = 118
        if a1 > 0:
            y1 = int(296 + (1.0 - a1) * 20)
            d.rounded_rectangle([lx, y1, lx + 610, y1 + 42], radius=8, fill=(15, 23, 40, int(230 * a1)), outline=(*EMERALD, int(210 * a1)), width=2)
            d.text((lx + 18, y1 + 9), "BURN THE CHAT  ·  TRACK 02: APPLICATION", font=f_eye, fill=(*EMERALD_HI, int(255 * a1)))

        if a2 > 0:
            y2 = int(364 + (1.0 - a2) * 24)
            d.text((lx, y2), "openui-radar", font=f_title, fill=(*WHITE, int(255 * a2)))

        if a3 > 0:
            y3 = int(478 + (1.0 - a3) * 20)
            d.text((lx, y3), "Zero-Chat Competitive Intelligence &", font=f_sub, fill=(*MUTED, int(245 * a3)))
            d.text((lx, y3 + 42), "SaaS Unit-Economics War-Room  ·  Monid Ready", font=f_sub, fill=(*EMERALD_HI, int(245 * a3)))

        if a4 > 0:
            y4 = int(596 + (1.0 - a4) * 18)
            pills = [
                ("1-Click Teardown Screens", EMERALD_HI),
                ("Live 12M ARR Simulator", INDIGO_HI),
                ("Monid Tool Gateway", WHITE),
            ]
            px = lx
            for p_txt, p_col in pills:
                bb = d.textbbox((0, 0), p_txt, font=f_pill)
                pw = (bb[2] - bb[0]) + 30
                d.rounded_rectangle([px, y4, px + pw, y4 + 38], radius=7, fill=(14, 21, 35, int(225 * a4)), outline=(*p_col, int(155 * a4)), width=1)
                d.text((px + 15, y4 + 7), p_txt, font=f_pill, fill=(*p_col, int(255 * a4)))
                px += pw + 12

        comp = Image.alpha_composite(frame, ov).convert("RGB")
        if i == int(total_f * 0.72):
            comp.save(banner_jpg, quality=88)
        if i < 10:
            comp = Image.fromarray((np.asarray(comp, dtype=np.float32) * (i / 10.0)).astype(np.uint8))
        assert ff.stdin is not None
        ff.stdin.write(comp.tobytes())

    assert ff.stdin is not None
    ff.stdin.close()
    ff.wait(timeout=30)
    print(f"[Intro] Rendered {intro_mp4} + {banner_jpg}")


def capture_live_radar(live_hud_mp4: Path, fonts: dict[str, str]) -> float:
    vite_proc = subprocess.Popen(
        ["npx", "vite", "preview", "--port", "4174", "--host", "127.0.0.1"],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    xvfb_proc = subprocess.Popen(
        ["Xvfb", ":97", "-screen", "0", "1920x1080x24", "-ac"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(1.6)
    env = os.environ.copy()
    env["DISPLAY"] = ":97"

    raw_x11 = OUT_DIR / "_raw_radar_x11.mp4"
    bins = (
        glob.glob("/home/boxd/.cache/ms-playwright/**/chrome", recursive=True)
        + glob.glob("/home/boxd/.cloakbrowser/**/chrome", recursive=True)
    )
    chrome_bin = bins[0] if bins else None

    try:
        with sync_playwright() as p:
            launch_kwargs = {
                "headless": False,
                "env": env,
                "args": [
                    "--window-position=0,0",
                    "--window-size=1920,1080",
                    "--force-dark-mode",
                    "--no-sandbox",
                    "--disable-infobars",
                ],
            }
            if chrome_bin:
                launch_kwargs["executable_path"] = chrome_bin

            browser = p.chromium.launch(**launch_kwargs)
            ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, color_scheme="dark", no_viewport=True)
            page = ctx.new_page()
            page.goto("http://127.0.0.1:4174/", wait_until="networkidle", timeout=30000)
            page.wait_for_timeout(1200)

            x11_ff = subprocess.Popen(
                [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-f", "x11grab", "-video_size", "1920x1080", "-framerate", "30",
                    "-i", ":97.0",
                    "-c:v", "libx264", "-preset", "ultrafast", "-crf", "16", "-pix_fmt", "yuv420p",
                    str(raw_x11),
                ],
            )

            print("[LiveCap] 1/5 Market Overview + Live Monid Tool Trace...")
            page.wait_for_timeout(5200)

            print("[LiveCap] 2/5 Zero-Chat Drill-Down into Jira Software Teardown Battlecard...")
            drill_btn = page.locator(".row-drill-btn").first
            drill_btn.click()
            page.wait_for_timeout(5400)

            back_btn = page.locator("button", has_text="Back to Overview").first
            back_btn.click()
            page.wait_for_timeout(2400)

            print("[LiveCap] 3/5 Live Strategy Pivot via mergeStatements() + OpenUI AST Drawer...")
            play_btn = page.locator(".strategy-play-card", has_text="AI Triage Copilot Tier").first
            play_btn.click()
            page.wait_for_timeout(2800)

            drawer_btn = page.locator(".exec-btn", has_text="OpenUI 1.0").first
            drawer_btn.click()
            page.wait_for_timeout(3200)
            drawer_btn.click()
            page.wait_for_timeout(800)

            print("[LiveCap] 4/5 Switching to Supabase Cloud DB Dossier + Monid Wallet Modal...")
            supa_btn = page.locator(".dossier-btn", has_text="Supabase.com").first
            supa_btn.click()
            page.wait_for_timeout(3600)

            monid_btn = page.locator(".monid-btn").first
            monid_btn.click()
            page.wait_for_timeout(2500)
            page.locator(".radar-modal .exec-btn", has_text="✕").first.click()
            page.wait_for_timeout(700)

            print("[LiveCap] 5/5 Custom Zero-Chat Domain Audit ('stripe.com')...")
            inp = page.locator(".radar-input").first
            inp.fill("stripe.com")
            page.wait_for_timeout(500)
            page.locator(".radar-search-bar button[type='submit']").click()
            page.wait_for_timeout(5200)

            x11_ff.send_signal(signal.SIGINT)
            x11_ff.wait(timeout=15)
            browser.close()
    finally:
        vite_proc.terminate()
        xvfb_proc.terminate()

    f_badge = ImageFont.truetype(fonts["mono"], 18)
    f_desc = ImageFont.truetype(fonts["display"], 22)
    chapters = [
        (0.2, 4.9, "01 / ZERO-CHAT EXECUTIVE WAR-ROOM", "Monid Tool Layer + Live Domain DNS & Competitor Matrix"),
        (5.3, 11.8, "02 / 1-CLICK TEARDOWN DRILL-DOWN", "@DrillDownCompetitor Streams Dedicated 4-Pillar Battlecard"),
        (13.2, 19.8, "03 / REACTIVE $STATE ARR + mergeStatements()", "1-Click Strategy Pivot Recalculates 12M ARR & LTV:CAC Live"),
        (20.2, 26.8, "04 / MONID UNIFIED TOOL GATEWAY", "Native /v1/discover -> /v1/inspect -> /v1/run Wallet Integration"),
        (27.2, 33.0, "05 / CUSTOM DOMAIN INTELLIGENCE", 'Instant Adaptive War-Room Generated for "stripe.com"'),
    ]

    reader = subprocess.Popen(
        ["ffmpeg", "-loglevel", "error", "-i", str(raw_x11), "-vf", f"fps={FPS},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        stdout=subprocess.PIPE,
    )
    writer = subprocess.Popen(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            str(live_hud_mp4),
        ],
        stdin=subprocess.PIPE,
    )

    frame_bytes = W * H * 3
    f_idx = 0
    while True:
        assert reader.stdout is not None
        buf = reader.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        cur_t = f_idx / FPS
        f_idx += 1

        active = next(((t0, t1, tg, ds) for (t0, t1, tg, ds) in chapters if t0 <= cur_t <= t1), None)
        if active is None:
            assert writer.stdin is not None
            writer.stdin.write(buf)
            continue

        t0, t1, tg, ds = active
        af = max(0.0, min(1.0, min((cur_t - t0) / 0.25, (t1 - cur_t) / 0.25)))
        img = Image.frombytes("RGB", (W, H), buf).convert("RGBA")
        hud = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(hud)
        b1 = d.textbbox((0, 0), tg, font=f_badge)
        b2 = d.textbbox((0, 0), ds, font=f_desc)
        cw = max(b1[2] - b1[0], b2[2] - b2[0]) + 44
        ch = 72
        cx = 34
        cy = H - 106 + int((1.0 - af) * 10)
        d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=10, fill=(10, 15, 26, int(235 * af)), outline=(*INDIGO, int(210 * af)), width=2)
        d.rounded_rectangle([cx, cy, cx + 6, cy + ch], radius=3, fill=(*EMERALD, int(255 * af)))
        d.text((cx + 20, cy + 11), tg, font=f_badge, fill=(*EMERALD_HI, int(255 * af)))
        d.text((cx + 20, cy + 36), ds, font=f_desc, fill=(*WHITE, int(255 * af)))
        assert writer.stdin is not None
        writer.stdin.write(Image.alpha_composite(img, hud).convert("RGB").tobytes())

    assert writer.stdin is not None
    writer.stdin.close()
    reader.wait(timeout=15)
    writer.wait(timeout=30)
    print(f"[LiveCap] Overlaid HUD on {f_idx} frames -> {live_hud_mp4}")
    return f_idx / FPS


def render_outro(outro_mp4: Path, hero_jpg: Path, fonts: dict[str, str]) -> None:
    total_f = 165  # 5.5s @ 30fps
    base_img = Image.open(hero_jpg).convert("RGB").resize((2100, 1181), Image.Resampling.LANCZOS)
    f_mono = ImageFont.truetype(fonts["mono"], 21)
    f_mono_sm = ImageFont.truetype(fonts["mono"], 18)
    f_title = ImageFont.truetype(fonts["display"], 68)
    f_sub = ImageFont.truetype(fonts["display"], 28)

    ff = subprocess.Popen(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
            str(outro_mp4),
        ],
        stdin=subprocess.PIPE,
    )

    for i in range(total_f):
        t = i / (total_f - 1)
        ox = int(85 - 35 * smoothstep(t))
        bg = base_img.crop((ox, 40, ox + W, 40 + H)).convert("RGBA")
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for x in range(0, 1220, 4):
            al = int(210 * ((1.0 - x / 1220.0) ** 1.45))
            d.rectangle([x, 0, x + 4, H], fill=(7, 11, 20, al))

        u = ease_out_cubic(i / 28.0)
        lx = 122
        d.rounded_rectangle([lx, 255, lx + 580, 297], radius=8, fill=(15, 23, 40, int(230 * u)), outline=(*EMERALD, int(205 * u)), width=2)
        d.text((lx + 18, 264), "ZERO-CHAT COMPETITIVE & PRICING WAR-ROOM", font=f_mono_sm, fill=(*EMERALD_HI, int(255 * u)))

        d.text((lx, 324), "openui-radar", font=f_title, fill=(*WHITE, int(255 * u)))
        d.text((lx, 418), "The right decision screen for every GTM & pricing question.", font=f_sub, fill=(*MUTED, int(250 * u)))

        d.rounded_rectangle([lx, 505, lx + 930, 655], radius=12, fill=(14, 21, 35, int(235 * u)), outline=(*INDIGO, int(190 * u)), width=2)
        d.text((lx + 24, 528), "Live War-Room:  https://openui-radar.wallyson.cyou/", font=f_mono, fill=(*EMERALD_HI, int(255 * u)))
        d.text((lx + 24, 574), "GitHub Source:  https://github.com/Wallysondevs/openui-radar", font=f_mono, fill=(*INDIGO_HI, int(255 * u)))
        d.text((lx + 24, 616), "Powered by:     @openuidev/react-lang + Monid Tool Gateway", font=f_mono_sm, fill=(*WHITE, int(225 * u)))

        comp = Image.alpha_composite(bg, ov).convert("RGB")
        if i >= total_f - 18:
            fade = (total_f - 1 - i) / 18.0
            comp = Image.fromarray((np.asarray(comp, dtype=np.float32) * fade).astype(np.uint8))
        assert ff.stdin is not None
        ff.stdin.write(comp.tobytes())

    assert ff.stdin is not None
    ff.stdin.close()
    ff.wait(timeout=30)
    print(f"[Outro] Rendered {outro_mp4}")


def main() -> None:
    fonts = ensure_fonts()
    hero_jpg = ROOT / "public" / "hero_radar.jpg"
    banner_jpg = ROOT / "public" / "og-banner.jpg"
    intro_mp4 = OUT_DIR / "01_intro.mp4"
    live_mp4 = OUT_DIR / "02_live.mp4"
    outro_mp4 = OUT_DIR / "03_outro.mp4"
    concat_txt = OUT_DIR / "concat.txt"
    music_wav = OUT_DIR / "soundtrack.wav"
    final_mp4 = OUT_DIR / "openui_radar_demo.mp4"

    render_intro_and_banner(intro_mp4, banner_jpg, hero_jpg, fonts)
    live_dur = capture_live_radar(live_mp4, fonts)
    render_outro(outro_mp4, hero_jpg, fonts)

    total_dur = 3.8 + live_dur + 5.5
    generate_executive_soundtrack(music_wav, total_dur)

    concat_txt.write_text(
        f"file '{intro_mp4.name}'\n"
        f"file '{live_mp4.name}'\n"
        f"file '{outro_mp4.name}'\n"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-i", str(music_wav),
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", str(SR),
            "-shortest", "-movflags", "+faststart",
            str(final_mp4),
        ],
        check=True,
    )
    print(f"[Master] COMPLETE: {final_mp4} ({final_mp4.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
