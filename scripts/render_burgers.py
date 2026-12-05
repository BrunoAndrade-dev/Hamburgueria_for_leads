"""Renderiza as duas recriações em camadas, com Pillow e FFmpeg.

O vídeo de referência orienta o ritmo; os ingredientes são sprites fotográficos.
Os valores de tempo e posição ficam explícitos para permitir ajustes posteriores.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass
import math
from pathlib import Path
import random
import subprocess

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "output/video/assets"
OUT = ROOT / "output/video"
WIDTH, HEIGHT, FPS, DURATION = 1280, 720, 24, 10
RESAMPLE = Image.Resampling.LANCZOS


@dataclass(frozen=True)
class Layer:
    name: str
    cell: int
    width: int
    height: int
    closed_bottom: float


def smooth(start: float, end: float, t: float) -> float:
    x = min(1.0, max(0.0, (t - start) / (end - start)))
    return x * x * x * (x * (x * 6 - 15) + 10)


def expansion(t: float) -> float:
    return smooth(0.85, 3.05, t) * (1 - smooth(6.05, 7.15, t))


def elevation(t: float) -> float:
    # A subida antecede a abertura; a descida termina depois da remontagem.
    return 76 * smooth(0.75, 1.85, t) * (1 - smooth(7.05, 8.05, t))


def sprite_atlas() -> dict[str, Image.Image]:
    atlas = Image.open(ASSETS / "ingredientes-atlas.png").convert("RGBA")
    names = ["top", "cheese", "beef", "chicken", "bacon", "onion",
             "tomato", "lettuce", "bottom"]
    result = {}
    for cell, name in enumerate(names):
        col, row = cell % 3, cell // 3
        box = (col * atlas.width // 3, row * atlas.height // 3,
               (col + 1) * atlas.width // 3, (row + 1) * atlas.height // 3)
        tile = atlas.crop(box)
        # O limiar ignora pixels quase transparentes longe do alimento.
        bounds = tile.getchannel("A").point(lambda a: 255 if a > 100 else 0).getbbox()
        if bounds is None:
            raise ValueError(f"Ingrediente sem pixels visíveis: {name}")
        result[name] = tile.crop(bounds)
    return result


def layers(variant: str) -> list[Layer]:
    # Ordem de composição do fundo para a frente, começando pela base.
    lower = [Layer("bottom", 8, 460, 66, 620),
             Layer("lettuce", 7, 540, 88, 577),
             Layer("tomato", 6, 490, 49, 531),
             Layer("onion", 5, 475, 39, 508)]
    if variant == "frango":
        return lower + [Layer("bacon", 4, 530, 48, 487),
                        Layer("chicken", 3, 485, 101, 468),
                        Layer("cheese", 1, 490, 67, 393),
                        Layer("top", 0, 480, 158, 369)]
    return lower + [Layer("beef", 2, 480, 94, 475),
                    Layer("cheese", 1, 490, 67, 405),
                    Layer("top", 0, 480, 158, 381)]


def background() -> Image.Image:
    small = Image.new("RGB", (320, 180))
    pixels = []
    for y in range(180):
        for x in range(320):
            r = ((x - 160) / 155) ** 2 + ((y - 100) / 115) ** 2
            glow = math.exp(-2.5 * r)
            floor = max(0, (y - 146) / 34)
            pixels.append((int(3 + 9 * glow + 2 * floor),
                           int(4 + 7 * glow), int(4 + 5 * glow)))
    small.putdata(pixels)
    return small.resize((WIDTH, HEIGHT), Image.Resampling.BICUBIC).convert("RGBA")


def board_image() -> Image.Image:
    board = Image.open(ASSETS / "tabua-transparente.png").convert("RGBA")
    bounds = board.getchannel("A").point(lambda a: 255 if a > 100 else 0).getbbox()
    if bounds is None:
        raise ValueError("Tábua sem pixels visíveis")
    board = board.crop(bounds)
    return board.resize((950, round(board.height * 950 / board.width)), RESAMPLE)


def steam(t: float, amount: float) -> Image.Image:
    haze = Image.new("RGBA", (640, 360))
    draw = ImageDraw.Draw(haze)
    # Curvas suaves e translúcidas, com velocidades diferentes, atrás da comida.
    for plume in range(7):
        side = -1 if plume % 2 else 1
        root_x = 320 + side * (132 + 12 * (plume // 2))
        phase = t * (0.6 + plume * 0.07) + plume * 1.8
        pts = []
        for j in range(75):
            u = j / 74
            x = root_x + 12 * math.sin(u * 8 + phase) + side * 17 * u
            y = 215 - 158 * u - 10 * math.sin(phase)
            pts.append((x, y))
        alpha = int((34 + 12 * math.sin(phase) ** 2) * amount)
        draw.line(pts, fill=(192, 187, 174, alpha), width=7 + plume % 3)
    return haze.filter(ImageFilter.GaussianBlur(5)).resize((WIDTH, HEIGHT), RESAMPLE)


def particle_specs() -> list[tuple[float, ...]]:
    rng = random.Random(17)
    return [(rng.uniform(-1, 1), rng.uniform(0, 1), rng.uniform(22, 70),
             rng.uniform(0.65, 2), rng.uniform(0, math.tau), rng.uniform(0.4, 1))
            for _ in range(190)]


def particles(t: float, specs: list[tuple[float, ...]], front: bool) -> Image.Image:
    effect = Image.new("RGBA", (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(effect)
    energy = smooth(1.1, 5.1, t) * (1 - 0.6 * smooth(7.7, 10, t))
    for i, (spread, seed, speed, size, phase, bright) in enumerate(specs):
        if (i % 4 == 0) != front:
            continue
        age = (t * speed + seed * 900) % 900
        x = 640 + spread * (200 + age * 0.45) + 13 * math.sin(t + phase)
        y = 760 - age
        fade = min(1, age / 100, (900 - age) / 130)
        alpha = int(175 * energy * fade * bright)
        if alpha < 1:
            continue
        draw.ellipse((x, y, x + size * 1.7, y + size * 1.7),
                     fill=(255, 176 + i % 35, 78, alpha))
        if i % 9 == 0:
            draw.line((x, y, x - spread * 3, y + 4),
                      fill=(255, 189, 96, alpha // 2), width=1)
    return effect.filter(ImageFilter.GaussianBlur(0.45))


class Scene:
    def __init__(self, variant: str):
        self.variant = variant
        self.items = layers(variant)
        atlas = sprite_atlas()
        self.sprites = {layer.name: atlas[layer.name].resize(
            (layer.width, layer.height), RESAMPLE) for layer in self.items}
        self.back = background()
        self.board = board_image()
        self.motes = particle_specs()

    def frame(self, t: float) -> Image.Image:
        scene = self.back.copy()
        opening = expansion(t)
        lift = elevation(t)
        floor_shadow = Image.new("RGBA", (WIDTH, HEIGHT))
        d = ImageDraw.Draw(floor_shadow)
        d.ellipse((190, 675, 1090, 727), fill=(0, 0, 0, 210))
        scene.alpha_composite(floor_shadow.filter(ImageFilter.GaussianBlur(14)))
        scene.alpha_composite(self.board, (165, 552))
        contact = Image.new("RGBA", (WIDTH, HEIGHT))
        d = ImageDraw.Draw(contact)
        # A sombra fica mais difusa e fraca à medida que a base se afasta da tábua.
        shadow_w = 224 + lift * 0.22
        d.ellipse((640 - shadow_w, 597 - lift * 0.025,
                   640 + shadow_w, 631 + lift * 0.025),
                  fill=(12, 5, 1, int(140 - lift * 0.8)))
        scene.alpha_composite(contact.filter(ImageFilter.GaussianBlur(7 + lift * 0.12)))
        scene.alpha_composite(steam(t, 0.2 + 0.8 * smooth(0.6, 2.8, t)))
        scene.alpha_composite(particles(t, self.motes, False))
        open_bottom = 620 - lift
        for index, layer in enumerate(self.items):
            if index:
                previous = self.items[index - 1]
                open_bottom -= previous.height + 4
            closed = layer.closed_bottom - lift
            y_bottom = closed + (open_bottom - closed) * opening
            # A pequena flutuação cessa completamente antes do pouso.
            float_y = opening * 2.5 * math.sin(t * 1.65 + index * 0.7)
            float_x = opening * 2.8 * math.sin(t * 0.8 + index * 0.9)
            sprite = self.sprites[layer.name]
            angle = opening * 0.7 * math.sin(t * 0.8 + index * 0.6)
            transformed = sprite.rotate(angle, Image.Resampling.BICUBIC, expand=True)
            x = round(640 - transformed.width / 2 + float_x)
            y = round(y_bottom - layer.height + float_y
                      - (transformed.height - layer.height) / 2)
            # A sombra entre camadas diminui quando elas deixam de se tocar.
            if index and opening < 0.6:
                occlusion = Image.new("RGBA", (WIDTH, HEIGHT))
                od = ImageDraw.Draw(occlusion)
                od.ellipse((x + 35, y_bottom - 8, x + layer.width - 35, y_bottom + 4),
                           fill=(25, 9, 2, int(45 * (1 - opening))))
                scene.alpha_composite(occlusion.filter(ImageFilter.GaussianBlur(5)))
            scene.alpha_composite(transformed, (x, y))
        scene.alpha_composite(particles(t, self.motes, True))
        return scene.convert("RGB")


def render(scene: Scene, ffmpeg: str, filename: str) -> None:
    target = OUT / filename
    command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
               "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size",
               f"{WIDTH}x{HEIGHT}", "-framerate", str(FPS), "-i", "pipe:0",
               "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
               "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-threads", "2",
               str(target)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        assert encoder.stdin is not None
        try:
            for frame in range(DURATION * FPS):
                encoder.stdin.write(scene.frame(frame / FPS).tobytes())
                if frame % 48 == 0:
                    print(f"{filename}: {frame}/{DURATION * FPS} quadros", flush=True)
        finally:
            encoder.stdin.close()
        if encoder.wait() != 0:
            raise RuntimeError(f"Falha no FFmpeg: {target}")
    print(f"Concluído: {target}", flush=True)


def preview(scene: Scene) -> None:
    times = [0.5, 2, 3.5, 5.5, 7.3, 9.5]
    contact = Image.new("RGB", (1280, 3 * 386), "#151515")
    draw = ImageDraw.Draw(contact)
    for i, t in enumerate(times):
        img = scene.frame(t).resize((640, 360), RESAMPLE)
        x, y = (i % 2) * 640, (i // 2) * 386
        contact.paste(img, (x, y))
        draw.text((x + 12, y + 367), f"{scene.variant} | {t:.1f}s", fill="#eeeeee")
    contact.save(OUT / f"preview-{scene.variant}.jpg", quality=92)
    scene.frame(0.5).save(OUT / f"capa-{scene.variant}.jpg", quality=95)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--preview-only", action="store_true")
    parser.add_argument("--variant", choices=["frango", "sem-bacon", "ambos"], default="ambos")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    variants = ["frango", "sem-bacon"] if args.variant == "ambos" else [args.variant]
    for variant in variants:
        scene = Scene(variant)
        preview(scene)
        if not args.preview_only:
            filename = "hamburguer-frango-com-bacon.mp4" if variant == "frango" else "hamburguer-bovino-sem-bacon.mp4"
            render(scene, args.ffmpeg, filename)


if __name__ == "__main__":
    main()
