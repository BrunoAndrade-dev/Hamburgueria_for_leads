"""Exporta a cena aprovada do Blender para a prova da oficina no navegador.

Executar: blender -b output/video-3d/hamburguer-frango.blend
  --python scripts/export_workshop_3d.py
Não modifica nem salva novamente a cena de origem.
"""

from __future__ import annotations

import json
from pathlib import Path

import bpy
import bmesh

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "site/public/media/workshop"
NAMES = ["bottom", "lettuce", "tomato", "onion", "bacon", "chicken", "cheese", "top"]


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.frame_set(1)
    bpy.ops.object.select_all(action="DESELECT")
    layers = []
    validation = []
    cursor = 0.43
    previous = 0.0
    for index, name in enumerate(NAMES):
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

    bpy.ops.export_scene.gltf(filepath=str(DEST / "frango.glb"), export_format="GLB",
                              use_selection=True, export_animations=False, export_extras=False,
                              export_apply=True, export_yup=True)
    (ROOT / "site/lib/workshop-layers.json").write_text(json.dumps({"layers": layers}, indent=2), encoding="utf-8")
    (DEST / "validation.json").write_text(json.dumps(validation, indent=2), encoding="utf-8")
    print("OFICINA_EXPORTADA", json.dumps(layers))


if __name__ == "__main__":
    main()
