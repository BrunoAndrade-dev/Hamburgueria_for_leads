"""Exporta a cena aprovada do Blender para a prova da oficina no navegador.

Executar: blender -b output/video-3d/hamburguer-frango.blend
  --python scripts/export_workshop_3d.py
Não modifica nem salva novamente a cena de origem.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import bpy
import bmesh

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "site/public/media/workshop"
NAMES = ["bottom", "lettuce", "tomato", "onion", "bacon", "chicken", "cheese", "top"]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--variant", choices=["frango", "bovino", "onion-rings"], default="frango")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    names = NAMES if args.variant == "frango" else ["bottom", "lettuce", "tomato", "onion", "beef", "cheese", "top"]
    if args.variant == "onion-rings":
        sys.path.insert(0, str(ROOT / "scripts"))
        from build_burger_3d import volume_mesh
        if "beef" not in bpy.data.objects:
            volume_mesh("beef", 3.65, 2.55)
        rings, _ = volume_mesh("rings", 3.65, 2.55)
        names = ["bottom", "beef", "cheese", "bacon", "rings", "top"]
        # Mesmas peças rígidas; apenas suas posições de montagem mudam nesta receita.
        for name, height in {"bottom": .43, "beef": 1.03, "cheese": 1.52, "bacon": 1.74, "rings": 2.30, "top": 3.20}.items():
            bpy.data.objects[name].animation_data_clear()
            bpy.data.objects[name].location.z = height
    DEST.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.frame_set(1)
    bpy.ops.object.select_all(action="DESELECT")
    layers = []
    validation = []
    cursor = 0.43
    previous = 0.0
    for index, name in enumerate(names):
        obj = bpy.data.objects[name]
        height = float(obj["altura_projetada_original"])
        if index:
            cursor += (previous + height) / 2 + 0.16
        layers.append({"name": name, "height": height, "closed": obj.location.z, "opened": cursor})
        previous = height
        # A animação é recriada por posições no navegador, nunca por escala.
        obj.animation_data_clear()
        obj.location = (0, 0, 0)
        obj.rotation_euler = (0, 0, 0)
        bpy.context.view_layer.objects.active = obj
        modifier = obj.modifiers.new("Malha para navegador", "DECIMATE")
        modifier.ratio = 0.28
        bpy.ops.object.modifier_apply(modifier=modifier.name)
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        volume = bm.calc_volume(signed=False)
        closed = all(edge.is_manifold for edge in bm.edges)
        bm.free()
        if volume <= 0 or not closed:
            raise RuntimeError(f"Ingrediente sem volume fechado: {name}")
        validation.append({"name": name, "volume": volume, "closed": closed,
                           "vertices": len(obj.data.vertices), "faces": len(obj.data.polygons)})
        obj.select_set(True)

    board = bpy.data.objects["Tabua"]
    board.select_set(True)
    # MixShader fotográfico do Cycles não é transportável para glTF.
    # Reutilizamos as imagens originais em um material PBR suportado.
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        images = [n.image for n in material.node_tree.nodes if n.type == "TEX_IMAGE" and n.image]
        if not images:
            continue
        image = images[0]
        nodes = material.node_tree.nodes
        nodes.clear()
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = image
        principal = nodes.new("ShaderNodeBsdfPrincipled")
        principal.inputs["Roughness"].default_value = 0.5
        principal.inputs["Specular IOR Level"].default_value = 0.2
        output = nodes.new("ShaderNodeOutputMaterial")
        material.node_tree.links.new(tex.outputs["Color"], principal.inputs["Base Color"])
        material.node_tree.links.new(principal.outputs["BSDF"], output.inputs["Surface"])

    bpy.ops.export_scene.gltf(filepath=str(DEST / f"{args.variant}.glb"), export_format="GLB",
                              use_selection=True, export_animations=False, export_extras=False,
                              export_apply=True, export_yup=True)
    suffix = "" if args.variant == "frango" else "-" + args.variant
    (ROOT / f"site/lib/workshop-layers{suffix}.json").write_text(json.dumps({"layers": layers}, indent=2), encoding="utf-8")
    (DEST / ("validation.json" if args.variant == "frango" else f"validation-{args.variant}.json")).write_text(json.dumps(validation, indent=2), encoding="utf-8")
    if args.variant == "onion-rings":
        # O pôster usa exatamente as malhas exportadas, remontadas nas posições iniciais.
        for obj in bpy.context.scene.objects:
            if obj.type == "MESH":
                obj.hide_render = obj.name not in names and obj.name != "Tabua"
        for layer in layers:
            bpy.data.objects[layer["name"]].location.z = layer["closed"]
        scene = bpy.context.scene
        scene.render.film_transparent = True
        scene.render.image_settings.color_mode = "RGBA"
        scene.render.resolution_percentage = 100
        scene.cycles.samples = 24
        scene.cycles.use_denoising = False
        scene.render.filepath = str(DEST / "onion-rings-poster.png")
        bpy.ops.render.render(write_still=True)
    print("OFICINA_EXPORTADA", json.dumps(layers))


if __name__ == "__main__":
    main()
