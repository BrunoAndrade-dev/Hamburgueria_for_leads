"""Prepara WebP com alfa, sem deformar os quadros renderizados no Blender."""

from pathlib import Path
import hashlib
import json

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path("/tmp/brasa-landing-transparent")
DEST = ROOT / "site/public/media"


def cropped(path: Path) -> Image.Image:
    image = Image.open(path).convert("RGBA")
    bounds = image.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    if bounds is None:
        raise ValueError(f"Quadro sem conteúdo: {path}")
    x0, y0, x1, y1 = bounds
    return image.crop((max(0, x0 - 12), max(0, y0 - 12),
                       min(image.width, x1 + 12), min(image.height, y1 + 12)))


def main() -> None:
    directory = DEST / "frango"
    directory.mkdir(parents=True, exist_ok=True)
    files, frame_map, known = [], [], {}
    for frame in range(1, 241):
        path = SOURCE / "frames-frango" / f"frame-{frame:04d}.png"
        image = cropped(path)
        digest = hashlib.sha256(image.tobytes()).hexdigest()[:12]
        if digest not in known:
            filename = f"{digest}.webp"
            image.save(directory / filename, format="WEBP", quality=90, method=6)
            known[digest] = len(files)
            files.append({"src": f"/media/frango/{filename}",
                          "width": image.width, "height": image.height})
        frame_map.append(known[digest])
        if frame == 1:
            image.save(DEST / "frango-poster.webp", format="WEBP", quality=94, method=6)
    manifest = {"fps": 24, "duration": 10, "frameCount": 240,
                "files": files, "frameMap": frame_map}
    (DEST / "frango-sequence.json").write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf-8")
    beef = cropped(SOURCE / "frames-sem-bacon/frame-0001.png")
    beef.save(DEST / "bovino-poster.webp", format="WEBP", quality=94, method=6)
    print(f"Sequência: 240 quadros, {len(files)} arquivos únicos com transparência")
    print(f"Peso total da sequência: {sum(p.stat().st_size for p in directory.glob('*.webp')) / 1024 / 1024:.2f} MiB")


if __name__ == "__main__":
    main()
