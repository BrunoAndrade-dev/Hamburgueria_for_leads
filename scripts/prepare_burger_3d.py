"""Separa as texturas existentes sem alterar a proporção dos ingredientes."""

from pathlib import Path
import json

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "output/video-3d/assets"
NAMES = ["top", "cheese", "beef", "chicken", "bacon", "onion",
         "tomato", "lettuce", "bottom"]


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    atlas = Image.open(ROOT / "output/video/assets/ingredientes-atlas.png").convert("RGBA")
    metadata = {}
    for cell, name in enumerate(NAMES):
        col, row = cell % 3, cell // 3
        tile = atlas.crop((col * atlas.width // 3, row * atlas.height // 3,
                           (col + 1) * atlas.width // 3, (row + 1) * atlas.height // 3))
        bounds = tile.getchannel("A").point(lambda a: 255 if a > 100 else 0).getbbox()
        if bounds is None:
            raise ValueError(f"Textura vazia: {name}")
        tile = tile.crop(bounds)
        tile.save(DEST / f"{name}.png")
        metadata[name] = {"width": tile.width, "height": tile.height,
                          "aspect": tile.width / tile.height}
    board = Image.open(ROOT / "output/imagegen/tabua-frontal-fundo-branco-v2.png")
    # Amostras da própria tábua: material do tampo e da borda, sem criar outra madeira.
    board.crop((180, 710, 1350, 830)).save(DEST / "wood-top.png")
    board.crop((180, 878, 1350, 918)).save(DEST / "wood-edge.png")
    (DEST / "textures.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    print(f"Texturas preservadas em {DEST}")


if __name__ == "__main__":
    main()
