"""Voix wolof de l'appli Xale Yi.

1. Lit toutes les phrases (src/content/lessons.ts et words.ts).
2. Pour chaque phrase qui n'a pas encore de fichier dans assets/audio/,
   génère la voix avec le modèle Adia (AYI-TEKK/Adia_TTS), en .mp3.
3. Réécrit src/audio/voices.ts pour que l'appli trouve les fichiers.

Une vraie voix enregistrée gagne toujours : dépose simplement
assets/audio/<id>.mp3 (ou .m4a / .wav) et elle ne sera jamais écrasée.

Usage (depuis le dossier app/) :
  python tools/generate_voices.py               # génère ce qui manque + index
  python tools/generate_voices.py --index-only  # seulement réécrire l'index
  python tools/generate_voices.py --limit 10    # tester sur 10 phrases
"""
import argparse
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "assets" / "audio"
INDEX = ROOT / "src" / "audio" / "voices.ts"
SOURCES = [ROOT / "src/content/lessons.ts", ROOT / "src/content/words.ts"]
EXTS = (".mp3", ".m4a", ".wav")

MODEL = "AYI-TEKK/Adia_TTS"
DESCRIPTION = (
    "A warm, natural Senegalese Wolof voice, clear and slow pronunciation, "
    "friendly teacher tone, very clean recording with no background noise."
)


def read_phrases():
    """[(id, wolof)] dans l'ordre des fichiers."""
    out = []
    pat = re.compile(r"\b[pw]\(\s*'([a-z0-9_]+)'\s*,\s*'([^']+)'")
    for f in SOURCES:
        out += pat.findall(f.read_text(encoding="utf-8"))
    return out


def existing(pid):
    for ext in EXTS:
        f = AUDIO / f"{pid}{ext}"
        if f.exists() and f.stat().st_size > 0:
            return f
    return None


def write_index(phrases):
    lines = [
        "// Fichier généré par tools/generate_voices.py — ne pas modifier à la main.",
        "// Chaque phrase dont le fichier assets/audio/<id>.mp3 existe est listée ici.",
        "export const VOICES: Record<string, number> = {",
    ]
    n = 0
    for pid, _ in phrases:
        f = existing(pid)
        if f:
            lines.append(f"  {pid}: require('../../assets/audio/{f.name}'),")
            n += 1
    lines.append("};")
    INDEX.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"📇 Index : {n} voix sur {len(phrases)} phrases")


def generate(phrases, limit):
    import soundfile as sf
    import torch
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer

    todo = [(pid, wo) for pid, wo in phrases if not existing(pid)]
    if limit:
        todo = todo[:limit]
    if not todo:
        print("✅ Toutes les phrases ont déjà une voix")
        return

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    print(f"🖥️ {device} — {len(todo)} phrases à générer")
    model = ParlerTTSForConditionalGeneration.from_pretrained(MODEL).to(device)
    tok = AutoTokenizer.from_pretrained(MODEL)
    desc_ids = tok(DESCRIPTION, return_tensors="pt").input_ids.to(device)
    has_ffmpeg = shutil.which("ffmpeg") is not None

    for i, (pid, wo) in enumerate(todo, 1):
        # Le point final aide le modèle à bien terminer la phrase
        text = wo.rstrip("!?.") + "."
        prompt = tok(text, return_tensors="pt").input_ids.to(device)
        torch.manual_seed(7)  # même voix d'une phrase à l'autre
        with torch.inference_mode():
            audio = model.generate(input_ids=desc_ids, prompt_input_ids=prompt)
        wav = AUDIO / f"{pid}.wav"
        sf.write(wav, audio.cpu().numpy().squeeze(), model.config.sampling_rate)
        if has_ffmpeg:
            mp3 = AUDIO / f"{pid}.mp3"
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
                 # coupe les silences au début et à la fin, volume homogène
                 "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm",
                 "-ac", "1", "-b:a", "64k", str(mp3)],
                check=True,
            )
            wav.unlink()
        print(f"🗣️ {i}/{len(todo)} {pid} — {wo}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--index-only", action="store_true")
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    AUDIO.mkdir(parents=True, exist_ok=True)
    phrases = read_phrases()
    print(f"📚 {len(phrases)} phrases trouvées")
    if not args.index_only:
        generate(phrases, args.limit)
    write_index(phrases)


if __name__ == "__main__":
    main()
