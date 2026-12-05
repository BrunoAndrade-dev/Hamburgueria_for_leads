"""Codifica os quadros 3D em MP4 e verifica a integridade de cada vídeo."""

import argparse
import json
from pathlib import Path
import subprocess

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output/video-3d"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--variant", required=True, choices=["frango", "sem-bacon"])
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--ffprobe", default="ffprobe")
    args = parser.parse_args()
    frame_dir = OUT / f"frames-{args.variant}"
    expected = [frame_dir / f"frame-{frame:04d}.png" for frame in range(1, 241)]
    missing = [str(p) for p in expected if not p.is_file()]
    if missing:
        raise FileNotFoundError(f"Faltam {len(missing)} quadros; primeiro: {missing[0]}")
    for path in expected:
        with Image.open(path) as image:
            if image.size != (1280, 720):
                raise ValueError(f"Resolução inválida em {path}: {image.size}")
            image.verify()
    filename = ("hamburguer-frango-com-bacon-3d.mp4" if args.variant == "frango"
                else "hamburguer-bovino-sem-bacon-3d.mp4")
    target = OUT / filename
    subprocess.run([args.ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
                    "-framerate", "24", "-start_number", "1", "-i",
                    str(frame_dir / "frame-%04d.png"), "-frames:v", "240",
                    "-vf", "hqdn3d=0.8:0.8:1.8:1.8", "-an", "-c:v", "libx264",
                    "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
                    "-movflags", "+faststart", str(target)], check=True)
    metadata = json.loads(subprocess.check_output([
        args.ffprobe, "-v", "error", "-count_frames", "-select_streams", "v:0",
        "-show_entries", "stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_read_frames:format=duration,size",
        "-of", "json", str(target)], text=True))
    stream = metadata["streams"][0]
    if (stream["width"], stream["height"], stream["nb_read_frames"],
        stream["r_frame_rate"], stream["codec_name"]) != (1280, 720, "240", "24/1", "h264"):
        raise ValueError(f"Metadados inesperados: {metadata}")
    if abs(float(metadata["format"]["duration"]) - 10) > 0.01:
        raise ValueError("Duração incorreta")
    subprocess.run([args.ffmpeg, "-v", "error", "-xerror", "-i", str(target),
                    "-f", "null", "-"], check=True)
    (OUT / f"metadados-{args.variant}.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    contact = Image.new("RGB", (1280, 1158), "#151515")
    draw = ImageDraw.Draw(contact)
    for i, frame in enumerate([13, 49, 85, 133, 181, 229]):
        with Image.open(frame_dir / f"frame-{frame:04d}.png") as image:
            contact.paste(image.resize((640, 360), Image.Resampling.LANCZOS),
                          ((i % 2) * 640, (i // 2) * 386))
        draw.text(((i % 2) * 640 + 12, (i // 2) * 386 + 366),
                  f"{(frame - 1) / 24:.1f}s", fill="#eeeeee")
    contact.save(OUT / f"conferencia-{args.variant}.jpg", quality=94)
    print(f"MP4 validado: {target}")


if __name__ == "__main__":
    main()
