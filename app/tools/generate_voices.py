"""Voix wolof de l'appli Xale Yi.

1. Lit toutes les phrases (src/content/wolof.json).
2. Pour chaque phrase qui n'a pas encore de fichier dans assets/audio/,
   génère la voix en .mp3 :
   - avec ElevenLabs si ELEVENLABS_API_KEY est défini (mêmes voix que les
     dessins animés Xale Yi, voix « Alimata » par défaut, ELEVEN_VOICE pour changer) ;
   - sinon avec le modèle libre Adia (AYI-TEKK/Adia_TTS).
   Une phrase peut avoir un champ "tts" dans wolof.json : c'est ce texte-là
   qui est lu (pour corriger une prononciation), sans changer ce qui s'affiche.
3. Réécrit src/audio/voices.ts pour que l'appli trouve les fichiers.

Une vraie voix enregistrée gagne toujours : dépose simplement
assets/audio/<id>.mp3 (ou .m4a / .wav) et elle ne sera jamais écrasée.

Usage (depuis le dossier app/) :
  python tools/generate_voices.py               # génère ce qui manque + index
  python tools/generate_voices.py --index-only  # seulement réécrire l'index
  python tools/generate_voices.py --limit 10    # tester sur 10 phrases
"""
import argparse
import json
import os
import shutil
import subprocess
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "assets" / "audio"
INDEX = ROOT / "src" / "audio" / "voices.ts"
WOLOF = ROOT / "src/content/wolof.json"
EXTS = (".mp3", ".m4a", ".wav")

MODEL = "AYI-TEKK/Adia_TTS"
DESCRIPTION = (
    "A warm, natural Senegalese Wolof voice, clear and slow pronunciation, "
    "friendly teacher tone, very clean recording with no background noise."
)


def read_phrases():
    """[(id, texte à lire)] dans l'ordre du fichier."""
    data = json.loads(WOLOF.read_text(encoding="utf-8"))
    return [(p["id"], p.get("tts") or p["wo"]) for p in data["phrases"]]


def finish(src, pid):
    """Coupe les silences, égalise le volume, mp3 mono léger."""
    mp3 = AUDIO / f"{pid}.mp3"
    if shutil.which("ffmpeg") is None:
        shutil.move(str(src), mp3)
        return
    tmp = AUDIO / f"{pid}.tmp.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
         "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                "apad=pad_dur=0.15,loudnorm=I=-16:TP=-1.5",
         "-ac", "1", "-ar", "44100", "-b:a", "64k", str(tmp)],
        check=True,
    )
    Path(src).unlink(missing_ok=True)
    tmp.rename(mp3)


def generate_elevenlabs(todo):
    import requests

    api = "https://api.elevenlabs.io/v1"
    h = {"xi-api-key": os.environ["ELEVENLABS_API_KEY"]}
    name = os.environ.get("ELEVEN_VOICE", "Alimata")
    r = requests.get(api + "/voices", headers=h, params={"page_size": 100}, timeout=60)
    r.raise_for_status()
    match = [v for v in r.json()["voices"] if v["name"].lower().startswith(name.lower())]
    if not match:
        raise SystemExit(f"voix « {name} » introuvable dans « Mes voix » ElevenLabs")
    voice = match[0]["voice_id"]
    models = [os.environ["ELEVEN_MODEL"]] if os.environ.get("ELEVEN_MODEL") else ["eleven_v3", "eleven_multilingual_v2"]
    model = None
    print(f"🎙️ ElevenLabs — voix {name} — {len(todo)} phrases")
    for i, (pid, text) in enumerate(todo, 1):
        raw = AUDIO / f"{pid}.raw.mp3"
        for m in ([model] if model else models):
            ok = False
            for k in range(4):
                res = requests.post(
                    f"{api}/text-to-speech/{voice}?output_format=mp3_44100_128",
                    headers={**h, "Content-Type": "application/json"},
                    json={"text": text, "model_id": m,
                          "voice_settings": {"stability": 0.6, "similarity_boost": 0.8}},
                    timeout=120,
                )
                if res.status_code == 200:
                    raw.write_bytes(res.content)
                    ok = True
                    break
                print("ElevenLabs", m, res.status_code, res.text[:200])
                if res.status_code in (400, 401, 403, 404, 422):
                    break  # ce modèle n'est pas permis : on essaie le suivant
                time.sleep(5 * (k + 1))
            if ok:
                model = m
                break
        if not raw.exists():
            raise SystemExit(f"échec ElevenLabs pour {pid}")
        finish(raw, pid)
        print(f"🗣️ {i}/{len(todo)} {pid} — {text}")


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
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    INDEX.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"📇 Index : {n} voix sur {len(phrases)} phrases")


def generate(phrases, limit):
    todo = [(pid, wo) for pid, wo in phrases if not existing(pid)]
    if limit:
        todo = todo[:limit]
    if not todo:
        print("✅ Toutes les phrases ont déjà une voix")
        return
    if os.environ.get("ELEVENLABS_API_KEY"):
        return generate_elevenlabs(todo)

    import soundfile as sf
    import torch
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    print(f"🖥️ {device} — {len(todo)} phrases à générer")
    model = ParlerTTSForConditionalGeneration.from_pretrained(MODEL).to(device)
    tok = AutoTokenizer.from_pretrained(MODEL)
    desc_ids = tok(DESCRIPTION, return_tensors="pt").input_ids.to(device)

    for i, (pid, wo) in enumerate(todo, 1):
        # Le point final aide le modèle à bien terminer la phrase
        text = wo.rstrip("!?.") + "."
        prompt = tok(text, return_tensors="pt").input_ids.to(device)
        torch.manual_seed(7)  # même voix d'une phrase à l'autre
        with torch.inference_mode():
            audio = model.generate(input_ids=desc_ids, prompt_input_ids=prompt)
        wav = AUDIO / f"{pid}.wav"
        sf.write(wav, audio.cpu().numpy().squeeze(), model.config.sampling_rate)
        finish(wav, pid)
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
