"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MathUtils, Mesh, MeshStandardMaterial } from "three";
import { comboItems, type ComboState } from "@/lib/workshop-combo";

export type ComboPresentation = { expansion: number; opening: number };

export function ComboScene({ combo, expanded, reducedMotion, presentation, onReady, onError }: {
  combo: ComboState; expanded: boolean; reducedMotion: boolean; presentation: RefObject<ComboPresentation>;
  onReady: () => void; onError: () => void;
}) {
  const { scene } = useLoader(GLTFLoader, "/media/workshop/combo/extras-front.glb");
  const { invalidate, gl, scene: renderScene, camera } = useThree();
  const presence = useRef<Record<string, number>>({});
  const meshes = useMemo(() => {
    const result: Mesh[] = [];
    scene.updateMatrixWorld(true);
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object.clone();
      if (object.parent) mesh.applyMatrix4(object.parent.matrixWorld);
      const material = (object.material as MeshStandardMaterial).clone();
      material.transparent = true;
      material.opacity = 0;
      material.emissive.set("#ffffff"); material.emissiveMap = material.map; material.emissiveIntensity = .12;
      mesh.material = material; mesh.visible = false; mesh.castShadow = true; mesh.receiveShadow = true;
      result.push(mesh);
    });
    return result;
  }, [scene]);

  useEffect(() => {
    let cancelled = false;
    for (const mesh of meshes) { const map = (mesh.material as MeshStandardMaterial).map; if (map) gl.initTexture(map); }
    void gl.compileAsync(renderScene, camera).then(() => { if (!cancelled) { onReady(); invalidate(); } })
      .catch(() => { if (!cancelled) onError(); });
    return () => { cancelled = true; };
  }, [meshes, gl, renderScene, camera, onReady, onError, invalidate]);
  useEffect(() => () => { for (const mesh of meshes) (mesh.material as MeshStandardMaterial).dispose(); }, [meshes]);
  useEffect(() => { invalidate(); }, [combo, expanded, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    const { items } = comboItems(combo);
    const factor = reducedMotion ? 1 : 1 - Math.exp(-6 * Math.min(delta, .05));
    let settled = true;
    for (const mesh of meshes) {
      const item = items.find(({ id }) => id === mesh.name);
      const target = expanded && presentation.current.expansion > .7 && presentation.current.opening < .02 && item ? 1 : 0;
      const old = presence.current[mesh.name] ?? 0;
      const next = MathUtils.lerp(old, target, factor);
      const opacity = Math.abs(next - target) < .001 ? target : next;
      presence.current[mesh.name] = opacity;
      if (opacity !== target) settled = false;
      if (item) mesh.userData.lastX = item.x;
      const targetX = mesh.userData.lastX ?? 0;
      const x = old === 0 ? targetX : MathUtils.lerp(mesh.position.x, targetX, factor);
      const settledX = Math.abs(x - targetX) < .001;
      if (!settledX) settled = false;
      mesh.position.set(settledX ? targetX : x, -.06 + (1 - opacity) * 1.2, 0);
      mesh.rotation.z = (1 - opacity) * .035;
      mesh.visible = opacity > .002;
      (mesh.material as MeshStandardMaterial).opacity = opacity;
    }
    gl.domElement.dataset.comboItems = meshes.filter((mesh) => mesh.visible).map((mesh) => mesh.name).join(",");
    gl.domElement.dataset.comboSettled = String(settled);
    if (!settled) invalidate();
  });

  return <group dispose={null}>{meshes.map((mesh) => <primitive key={mesh.name} object={mesh} />)}</group>;
}
