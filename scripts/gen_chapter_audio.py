#!/usr/bin/env python3
"""Generate audiobook MP3s for every chapter using Piper TTS (open source).

Reads content/chapters/<slug>/<num>.md, strips markdown to speakable text,
synthesizes with the Lessac medium voice, encodes to 48kbps mono MP3 via
ffmpeg into public/audio/chapters/<slug>/<num>.mp3.

Usage:
  python3 scripts/gen_chapter_audio.py [slug ...]   # default: all
"""
import re
import subprocess
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS = ROOT / "content" / "chapters"
OUT = ROOT / "public" / "audio" / "chapters"
MODEL = ROOT / "audio-voices" / "en_US-ljspeech-medium.onnx"

sys.path.insert(0, str(Path.home() / "Library/Python/3.9/lib/python/site-packages"))
from piper.voice import PiperVoice  # noqa: E402


def md_to_speech(md: str) -> str:
    lines = []
    for raw in md.splitlines():
        line = raw.strip()
        if not line:
            continue
        # headings -> speak the title plainly
        line = re.sub(r"^#{1,6}\s*", "", line)
        # images / html tags
        line = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", line)
        # links -> keep link text
        line = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", line)
        # bold/italic/code markers
        line = re.sub(r"[*_`~]+", "", line)
        # scenario bold question/answer markers
        line = line.replace("**Question**", "Question.").replace("**Answer**", "Answer.")
        line = re.sub(r"\s+", " ", line).strip()
        if line:
            lines.append(line)
    # join paragraphs with a pause-ish separator
    return "\n\n".join(lines)


def synth(text: str, wav_path: Path, voice: PiperVoice):
    """Synthesize text to a 16-bit mono WAV at the model's sample rate."""
    chunks = []
    rate = None
    for chunk in voice.synthesize(text):
        if rate is None:
            rate = chunk.sample_rate
        chunks.append(chunk.audio_int16_bytes)
    if rate is None:
        return False
    data = b"".join(chunks)
    with wave.open(str(wav_path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(data)
    return True


def to_mp3(wav_path: Path, mp3_path: Path):
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(wav_path),
            "-ac", "1", "-ar", "24000", "-b:a", "48k",
            str(mp3_path),
        ],
        check=True,
    )


def main():
    only = set(sys.argv[1:])
    voice = PiperVoice.load(str(MODEL))
    files = sorted(CHAPTERS.glob("*/*.md"))
    if only:
        files = [f for f in files if f.parent.name in only]
    print(f"{len(files)} chapters to process")
    tmp = OUT / "_tmp.wav"
    done = skipped = failed = 0
    for i, md_path in enumerate(files, 1):
        slug, num = md_path.parent.name, md_path.stem
        mp3 = OUT / slug / f"{num}.mp3"
        if mp3.exists():
            skipped += 1
            continue
        text = md_to_speech(md_path.read_text())
        if len(text) < 50:
            skipped += 1
            continue
        try:
            tmp.parent.mkdir(parents=True, exist_ok=True)
            if not synth(text, tmp, voice):
                failed += 1
                continue
            to_mp3(tmp, mp3)
            done += 1
            if done % 10 == 0:
                print(f"[{i}/{len(files)}] {slug}/{num} done={done} skip={skipped} fail={failed}", flush=True)
        except Exception as e:  # noqa: BLE001
            failed += 1
            print(f"FAIL {slug}/{num}: {e}", flush=True)
    tmp.unlink(missing_ok=True)
    print(f"DONE generated={done} skipped={skipped} failed={failed}")


if __name__ == "__main__":
    main()
