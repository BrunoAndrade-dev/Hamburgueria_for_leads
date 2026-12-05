"""Renderiza uma cena .blend já construída e verifica a invariância dos volumes."""

import argparse
from array import array
import hashlib
import json
from pathlib import Path
import shutil
import sys

import bmesh
import bpy


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output/video-3d"


def main() -> None:
    global OUT
    parser = argparse.ArgumentParser()
    parser.add_argument("--variant", required=True, choices=["frango", "sem-bacon"])
    parser.add_argument("--samples", type=int, default=16)
    parser.add_argument("--start", type=int, default=1)
    parser.add_argument("--end", type=int, default=240)
    parser.add_argument("--output-dir", type=Path)
    parser.add_argument("--transparent", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    if args.output_dir is not None:
        OUT = args.output_dir.resolve()
    OUT.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = False
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.08
    scene.cycles.adaptive_min_samples = 4
    scene.cycles.max_bounces = 3
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 1
    scene.render.use_persistent_data = True
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if args.transparent else "RGB"
    scene.render.film_transparent = args.transparent
    scene.render.image_settings.compression = 15
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 6
    # O fundo é o World escuro; evitar um plano infinito iluminado em todos os pixels.
    if "Fundo escuro" in scene.objects:
        scene.objects["Fundo escuro"].hide_render = True
    if not args.transparent and args.output_dir is None:
        bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath)
    objects = [obj for obj in scene.objects if "proporcao_original" in obj]
    records = []
    for obj in objects:
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        volume = abs(bm.calc_volume(signed=True))
        boundary_edges = sum(1 for e in bm.edges if e.is_boundary)
        bm.free()
        if volume <= 0 or boundary_edges:
            raise ValueError(f"Volume inválido em {obj.name}: {volume}, bordas={boundary_edges}")
        expected_hash = None
        for frame in range(1, 241):
            scene.frame_set(frame)
            evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
            if any(abs(s - 1.0) > 1e-6 for s in evaluated.scale):
                raise ValueError(f"Escala alterada em {obj.name}, quadro {frame}")
            # Coordenadas locais iguais em todos os quadros: sem squash, shape keys ou deformação.
            coordinates = array("f", [0.0]) * (len(evaluated.data.vertices) * 3)
            evaluated.data.vertices.foreach_get("co", coordinates)
            digest = hashlib.sha256(coordinates.tobytes()).hexdigest()
            if expected_hash is None:
                expected_hash = digest
            elif digest != expected_hash:
                raise ValueError(f"Geometria deformada em {obj.name}, quadro {frame}")
        records.append({"ingredient": obj.name, "volume": volume,
                        "boundary_edges": boundary_edges, "mesh_sha256": expected_hash,
                        "checked_frames": 240, "constant_geometry": True,
                        "constant_scale": [1, 1, 1]})
    report = OUT / f"validacao-{args.variant}.json"
    report.write_text(json.dumps(records, indent=2), encoding="utf-8")
    print(f"Volumes e proporções constantes: {report}", flush=True)
    frames = OUT / f"frames-{args.variant}"
    frames.mkdir(exist_ok=True)
    cache = {}
    rendered = 0
    for frame in range(args.start, args.end + 1):
        scene.frame_set(frame)
        signature = tuple(round(v, 7) for obj in [*objects, scene.camera]
                          for row in obj.matrix_world for v in row)
        signature += (round(scene.camera.data.ortho_scale, 7),)
        path = frames / f"frame-{frame:04d}.png"
        if signature in cache:
            # Reutilizar apenas estados idênticos, sem interpolar imagens ou alterar o FPS.
            shutil.copyfile(cache[signature], path)
        else:
            scene.render.filepath = str(path)
            bpy.ops.render.render(write_still=True)
            cache[signature] = path
            rendered += 1
        if frame % 12 == 0:
            print(f"PROGRESSO {args.variant}: {frame}/240; {rendered} estados renderizados", flush=True)
    (OUT / f"render-{args.variant}.json").write_text(json.dumps({
        "start": args.start, "end": args.end, "rendered_states": rendered,
        "reused_identical_states": args.end - args.start + 1 - rendered,
        "samples": args.samples, "resolution": [1280, 720]}, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
