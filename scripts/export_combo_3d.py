"""Cria volumes fechados dos acompanhamentos a partir dos recortes aprovados.

Executar com Blender 4.0: blender -b --python scripts/export_combo_3d.py.
A profundidade é inferida; o resultado foi projetado para a câmera frontal da oficina.
"""
from __future__ import annotations

import json
from pathlib import Path
import sys

import bpy
import bmesh

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build_burger_3d as reconstruction

reconstruction.ASSETS = ROOT / "output/video-3d/assets/combo"
DEST = ROOT / "site/public/media/workshop/combo"
PROFILES = {
    "fries-small": (1.7, 1.25), "fries-medium": (2.05, 1.5), "fries-large": (2.45, 1.8),
    "nuggets-small": (1.65, 1.15), "nuggets-medium": (1.95, 1.4), "nuggets-large": (2.3, 1.65),
    "soda": (1.65, 0.55),
}


def main() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    records = []
    for name, (width, depth) in PROFILES.items():
        reconstruction.ASSETS = ROOT / "output/video-3d/assets/combo" / ("" if name == "soda" else "front")
        # A amostragem maior preserva as hastes e o contorno do cabo metálico.
        obj, _ = reconstruction.volume_mesh(name, width, depth, resolution=220 if name == "soda" else 320)
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
        bm.to_mesh(obj.data)
        bm.free()
        bpy.context.view_layer.objects.active = obj
        modifier = obj.modifiers.new("Malha para a oficina", "DECIMATE")
        modifier.ratio = 0.18
        bpy.ops.object.modifier_apply(modifier=modifier.name)
        # Origem no centro da base: cada tamanho nasce com proporções próprias.
        actual_width = max(v.co.x for v in obj.data.vertices) - min(v.co.x for v in obj.data.vertices)
        for vertex in obj.data.vertices:
            vertex.co *= width / actual_width
        minimum = min(v.co.z for v in obj.data.vertices)
        for vertex in obj.data.vertices:
            vertex.co.z -= minimum
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        closed = all(edge.is_manifold for edge in bm.edges)
        volume = bm.calc_volume(signed=False)
        bm.free()
        if not closed or volume <= 0:
            raise RuntimeError(f"Malha sem volume fechado: {name}")
        spans = [max(v.co[i] for v in obj.data.vertices) - min(v.co[i] for v in obj.data.vertices) for i in range(3)]
        records.append({"id": name, "width": spans[0], "depth": spans[1], "height": spans[2],
                        "volume": volume, "closed": closed, "faces": len(obj.data.polygons)})
        material = obj.data.materials[0]
        image = next(n.image for n in material.node_tree.nodes if n.type == "TEX_IMAGE")
        material.node_tree.nodes.clear()
        tex = material.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = image
        surface = material.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
        surface.inputs["Roughness"].default_value = 0.35 if name == "soda" else 0.55
        output = material.node_tree.nodes.new("ShaderNodeOutputMaterial")
        material.node_tree.links.new(tex.outputs["Color"], surface.inputs["Base Color"])
        material.node_tree.links.new(surface.outputs["BSDF"], output.inputs["Surface"])
        obj.select_set(True)
    bpy.ops.object.select_all(action="SELECT")
    DEST.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(DEST / "extras-front.glb"), export_format="GLB", use_selection=True,
                              export_animations=False, export_extras=False, export_yup=True,
                              export_image_format="JPEG", export_jpeg_quality=88)
    (DEST / "validation-front.json").write_text(json.dumps(records, indent=2), encoding="utf-8")
    print("COMBO_EXPORTADO", json.dumps(records))


if __name__ == "__main__":
    main()
