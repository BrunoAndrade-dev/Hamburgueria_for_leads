"""Reconstrução volumétrica guiada por imagens; executar com o Python do Blender.

As fotografias definem a silhueta e a textura. A profundidade é inferida por um
campo de distância da silhueta, com duas superfícies unidas nas bordas. Não há
planos transparentes representando ingredientes, nem animação de escala.
"""

from __future__ import annotations

import argparse
from collections import deque
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output/video-3d"
ASSETS = OUT / "assets"
ANGLE = math.radians(12)
UP = Vector((0, math.sin(ANGLE), math.cos(ANGLE)))
DEPTH = Vector((0, math.cos(ANGLE), -math.sin(ANGLE)))
FPS = 24
FRAMES = 240
PROFILES = {
    "bottom": (3.65, 2.50, 0.43),
    "lettuce": (4.05, 2.70, 0.83),
    "tomato": (3.70, 2.50, 1.08),
    "onion": (3.60, 2.40, 1.28),
    "bacon": (3.95, 2.50, 1.48),
    "beef": (3.65, 2.55, 1.68),
    "chicken": (3.75, 2.55, 1.83),
    "cheese": (3.75, 2.45, 2.25),
    "top": (3.70, 2.75, 2.86),
}


def smooth(a: float, b: float, t: float) -> float:
    u = min(1.0, max(0.0, (t - a) / (b - a)))
    return u ** 3 * (u * (u * 6 - 15) + 10)


def opening(t: float) -> float:
    return smooth(0.85, 3.05, t) * (1 - smooth(6.05, 7.15, t))


def lift(t: float) -> float:
    return 0.65 * smooth(0.75, 1.85, t) * (1 - smooth(7.05, 8.05, t))


def track_camera(camera: bpy.types.Object, target: Vector) -> None:
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()


def material_photo(name: str, texture: bpy.types.Image, roughness: float = 0.48,
                   photographic_fill: float = 0.38) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    links = material.node_tree.links
    output = nodes.new("ShaderNodeOutputMaterial")
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = texture
    tex.interpolation = "Linear"
    tex.extension = "EXTEND"
    principal = nodes.new("ShaderNodeBsdfPrincipled")
    principal.inputs["Roughness"].default_value = roughness
    principal.inputs["Specular IOR Level"].default_value = 0.23
    links.new(tex.outputs["Color"], principal.inputs["Base Color"])
    emission = nodes.new("ShaderNodeEmission")
    links.new(tex.outputs["Color"], emission.inputs["Color"])
    emission.inputs["Strength"].default_value = 0.75
    mix = nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = photographic_fill
    links.new(principal.outputs[0], mix.inputs[1])
    links.new(emission.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    if name not in {"wood", "edge"}:
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.11
        bump.inputs["Distance"].default_value = 0.025
        links.new(tex.outputs["Color"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], principal.inputs["Normal"])
    return material


def volume_mesh(name: str, width: float, depth: float, resolution: int = 220) -> tuple[bpy.types.Object, float]:
    image = bpy.data.images.load(str(ASSETS / f"{name}.png"), check_existing=True)
    iw, ih = image.size
    height = width * ih / iw
    nx = resolution
    nz = max(38, round(nx * ih / iw))
    pixels = image.pixels[:]
    mask, colors = [], []
    for j in range(nz + 1):
        for i in range(nx + 1):
            px = min(iw - 1, round(i / nx * (iw - 1)))
            py = min(ih - 1, round(j / nz * (ih - 1)))
            p = (py * iw + px) * 4
            mask.append(pixels[p + 3] > 0.4)
            colors.append(sum(pixels[p:p + 3]) / 3)
    columns = nx + 1
    distances = [999] * len(mask)
    queue = deque()
    for idx, inside in enumerate(mask):
        j, i = divmod(idx, columns)
        if not inside or i in {0, nx} or j in {0, nz}:
            distances[idx] = 0
            queue.append(idx)
    while queue:
        idx = queue.popleft()
        j, i = divmod(idx, columns)
        for next_idx in ((idx - 1 if i else -1),
                         (idx + 1 if i < nx else -1),
                         (idx - columns if j else -1),
                         (idx + columns if j < nz else -1)):
            if next_idx >= 0 and distances[next_idx] > distances[idx] + 1:
                distances[next_idx] = distances[idx] + 1
                queue.append(next_idx)
    max_distance = max(d for d, inside in zip(distances, mask) if inside)
    vertices, uv_coordinates = [], []
    for side in (-1, 1):
        for idx, distance in enumerate(distances):
            j, i = divmod(idx, columns)
            u, v = i / nx, j / nz
            distance_ratio = min(1.0, distance / max(1, max_distance))
            fullness = math.sin(math.pi / 2 * math.sqrt(distance_ratio))
            # Relevo real na superfície; a silhueta continua derivada do alfa original.
            detail = (colors[idx] - 0.35) * 0.045 * fullness
            thickness = max(0.004, depth / 2 * fullness + detail)
            point = Vector(((u - 0.5) * width, 0, 0)) + UP * ((v - 0.5) * height)
            point += DEPTH * (side * thickness)
            vertices.append(tuple(point))
            uv_coordinates.append((u, v))
    offset = len(mask)
    faces, edges = [], {}
    for j in range(nz):
        for i in range(nx):
            a = j * columns + i
            quad = (a, a + 1, a + columns + 1, a + columns)
            if not all(mask[v] for v in quad):
                continue
            faces.append(quad)
            faces.append(tuple(v + offset for v in reversed(quad)))
            for p, q in zip(quad, quad[1:] + quad[:1]):
                edge = tuple(sorted((p, q)))
                edges[edge] = edges.get(edge, 0) + 1
    for (a, b), count in edges.items():
        if count == 1:
            faces.append((a, a + offset, b + offset, b))
    mesh = bpy.data.meshes.new(f"volume-{name}")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    uv = mesh.uv_layers.new(name="FotografiaOriginal")
    for poly in mesh.polygons:
        poly.use_smooth = True
        for loop in poly.loop_indices:
            uv.data[loop].uv = uv_coordinates[mesh.loops[loop].vertex_index]
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material_photo(name, image,
        roughness=0.38 if name in {"tomato", "cheese", "onion"} else 0.52))
    # As normais são recalculadas depois de unir a frente, o verso e as bordas.
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)
    obj["origem"] = "silhueta e textura originais; profundidade inferida"
    obj["proporcao_original"] = iw / ih
    obj["largura_original"] = width
    obj["altura_projetada_original"] = height
    return obj, height


def board() -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.15, -0.2))
    obj = bpy.context.object
    obj.name = "Tabua"
    obj.dimensions = (7.5, 4.25, 0.27)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = obj.modifiers.new("Bordas suaves", "BEVEL")
    bevel.width = 0.06
    bevel.segments = 4
    obj.modifiers.new("Normais", "WEIGHTED_NORMAL")
    obj.data.use_auto_smooth = True
    for filename, name in [("wood-top.png", "wood"), ("wood-edge.png", "edge")]:
        tex = bpy.data.images.load(str(ASSETS / filename), check_existing=True)
        obj.data.materials.append(material_photo(name, tex, 0.45, 0.12))
    # Mapeamento próprio para tampo e bordas da tábua tridimensional.
    uv = obj.data.uv_layers.active
    for poly in obj.data.polygons:
        top = abs(poly.normal.z) > 0.5
        poly.material_index = 0 if top else 1
        for li in poly.loop_indices:
            v = obj.data.vertices[obj.data.loops[li].vertex_index].co
            if top:
                uv.data[li].uv = (v.x / 7.5 + 0.5, v.y / 4.25 + 0.5)
            elif abs(poly.normal.y) > 0.5:
                uv.data[li].uv = (v.x / 7.5 + 0.5, v.z / 0.27 + 0.5)
            else:
                uv.data[li].uv = (v.y / 4.25 + 0.5, v.z / 0.27 + 0.5)
    obj.select_set(False)
    return obj


def area(name: str, location: tuple, energy: float, size: float, color: tuple) -> None:
    light = bpy.data.lights.new(name, "AREA")
    light.energy, light.size, light.color = energy, size, color
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 2.0)) - obj.location).to_track_quat("-Z", "Y").to_euler()


def setup(variant: str, engine: str, samples: int) -> tuple:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    scene = bpy.context.scene
    scene.render.engine = engine
    scene.render.resolution_x, scene.render.resolution_y = 1280, 720
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 1, FRAMES
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.film_transparent = False
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 6
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "Medium High Contrast"
    scene.view_settings.exposure = -0.3
    if engine == "CYCLES":
        scene.cycles.device = "CPU"
        scene.cycles.samples = samples
        # O pacote local não inclui OpenImageDenoise; não depender desse módulo.
        scene.cycles.use_denoising = False
        scene.cycles.max_bounces = 3
        scene.cycles.diffuse_bounces = 2
        scene.cycles.glossy_bounces = 2
        scene.cycles.transparent_max_bounces = 0
        scene.render.use_persistent_data = True
    else:
        scene.eevee.taa_render_samples = samples
        scene.eevee.use_gtao = True
        scene.eevee.gtao_distance = 3
        scene.eevee.gtao_factor = 1.2
        scene.eevee.use_soft_shadows = True
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.015, 0.018, 0.02, 1)
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25
    area("Luz principal", (-4, -7, 8), 650, 6, (1, 0.91, 0.79))
    area("Preenchimento", (5, -5, 5), 400, 5, (0.88, 0.93, 1))
    area("Recorte", (2, 5, 8), 900, 4, (1, 0.81, 0.6))
    board()
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.35))
    floor = bpy.context.object
    floor.name = "Fundo escuro"
    floor.hide_render = True
    mat = bpy.data.materials.new("Fundo")
    mat.diffuse_color = (0.006, 0.007, 0.008, 1)
    floor.data.materials.append(mat)
    floor.select_set(False)
    names = ["bottom", "lettuce", "tomato", "onion"]
    if variant == "frango":
        names += ["bacon", "chicken", "cheese", "top"]
    else:
        names += ["beef", "cheese", "top"]
    items = []
    for name in names:
        width, depth, closed = PROFILES[name]
        obj, height = volume_mesh(name, width, depth)
        if variant == "sem-bacon" and name in {"cheese", "top"}:
            closed -= 0.16
        items.append((obj, height, closed))
    camera_data = bpy.data.cameras.new("Camera")
    camera = bpy.data.objects.new("Camera", camera_data)
    bpy.context.collection.objects.link(camera)
    camera_data.type = "ORTHO"
    scene.camera = camera
    geometry_stats = []
    for obj, height, closed in items:
        xs = [v.co.x for v in obj.data.vertices]
        ys = [v.co.y for v in obj.data.vertices]
        zs = [v.co.z for v in obj.data.vertices]
        geometry_stats.append({"name": obj.name, "vertices": len(obj.data.vertices),
                               "faces": len(obj.data.polygons),
                               "span_xyz": [max(xs)-min(xs), max(ys)-min(ys), max(zs)-min(zs)],
                               "original_aspect": obj["proporcao_original"]})
    return scene, camera, items, geometry_stats


def animate(scene: bpy.types.Scene, camera: bpy.types.Object, items: list) -> None:
    open_centers = []
    previous_height = 0
    cursor = 0.43
    for i, (_, height, _) in enumerate(items):
        if i:
            cursor += (previous_height + height) / 2 + 0.16
        open_centers.append(cursor)
        previous_height = height
    open_top = open_centers[-1] + items[-1][1] / 2 + 0.65
    for frame in range(1, FRAMES + 1):
        t = (frame - 1) / FPS
        amount, elevation = opening(t), lift(t)
        for i, (obj, height, closed) in enumerate(items):
            z = closed + amount * (open_centers[i] - closed) + elevation
            obj.location = (0.018 * amount * math.sin(i), 0, z)
            obj.rotation_euler = (0, 0, math.radians(1.1) * amount * math.sin(i))
            obj.keyframe_insert(data_path="location", frame=frame)
            obj.keyframe_insert(data_path="rotation_euler", frame=frame)
        # Reenquadramento pela câmera: nenhum ingrediente muda de escala ou espessura.
        target_z = 1.8 + amount * ((open_top - 0.25) / 2 - 1.8)
        target = Vector((0, 0, target_z))
        camera.location = target - DEPTH * 28
        track_camera(camera, target)
        camera.data.ortho_scale = 9.8 + amount * (max(9.8, (open_top + 1.0) * 16 / 9) - 9.8)
        camera.keyframe_insert(data_path="location", frame=frame)
        camera.keyframe_insert(data_path="rotation_euler", frame=frame)
        camera.data.keyframe_insert(data_path="ortho_scale", frame=frame)
    for obj, _, _ in items:
        for curve in obj.animation_data.action.fcurves:
            for key in curve.keyframe_points:
                key.interpolation = "LINEAR"
    for owner in (camera, camera.data):
        for curve in owner.animation_data.action.fcurves:
            for key in curve.keyframe_points:
                key.interpolation = "LINEAR"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--variant", choices=["frango", "sem-bacon"], required=True)
    parser.add_argument("--engine", default="CYCLES", choices=["CYCLES", "BLENDER_EEVEE"])
    parser.add_argument("--samples", type=int, default=24)
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--frame-start", type=int, default=1)
    parser.add_argument("--frame-end", type=int, default=FRAMES)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    OUT.mkdir(parents=True, exist_ok=True)
    scene, camera, items, stats = setup(args.variant, args.engine, args.samples)
    animate(scene, camera, items)
    # Texturas incluídas no .blend para que a cena não dependa de caminhos temporários.
    bpy.ops.file.pack_all()
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / f"hamburguer-{args.variant}.blend"))
    report = {"variant": args.variant, "geometry": stats,
              "frames": FRAMES, "fps": FPS,
              "scale_keyframes": sum(1 for obj, _, _ in items
                  for curve in obj.animation_data.action.fcurves if curve.data_path == "scale"),
              "depth_source": "aproximação autorizada a partir da silhueta e textura frontal"}
    (OUT / f"geometria-{args.variant}.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    if args.preview:
        scene.render.resolution_percentage = 60
        for frame, label in [(13, "montado"), (109, "separado"), (229, "pouso")]:
            scene.frame_set(frame)
            scene.render.filepath = str(OUT / f"preview-{args.variant}-{label}.png")
            bpy.ops.render.render(write_still=True)
        scene.frame_set(109)
        inspection = camera.copy()
        inspection.data = camera.data.copy()
        inspection.animation_data_clear()
        inspection.data.animation_data_clear()
        bpy.context.collection.objects.link(inspection)
        target = Vector((0, 0, camera.location.z - 28 * math.sin(ANGLE)))
        inspection.location = (10, -22, target.z + 7)
        track_camera(inspection, target)
        scene.camera = inspection
        scene.render.filepath = str(OUT / f"preview-{args.variant}-volume.png")
        bpy.ops.render.render(write_still=True)
    else:
        frame_dir = OUT / f"frames-{args.variant}"
        frame_dir.mkdir(exist_ok=True)
        scene.render.filepath = str(frame_dir / "frame-")
        scene.frame_start, scene.frame_end = args.frame_start, args.frame_end
        bpy.ops.render.render(animation=True)


if __name__ == "__main__":
    main()
