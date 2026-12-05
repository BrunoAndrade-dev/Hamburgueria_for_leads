"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MathUtils, Mesh, MeshStandardMaterial, OrthographicCamera, type Group } from "three";
import { editableWorkshopLayers, initialLayerPresence, workshopLayout } from "@/lib/workshop-layout";
import type { WorkshopQuantities } from "@/lib/workshop-ingredients";

type Props = {
  active: boolean;
  intro: boolean;
  opened: boolean;
  quantities: WorkshopQuantities;
  reducedMotion: boolean;
  onReady: () => void;
  onOpenComplete: () => void;
};

function Ingredients({ active, intro, opened, quantities, reducedMotion, onReady, onOpenComplete }: Props) {
  const { scene } = useLoader(GLTFLoader, "/media/workshop/frango.glb");
  const { camera, size, invalidate, gl } = useThree();
  const root = useRef<Group>(null);
  const amount = useRef({ opening: 0, presence: initialLayerPresence() });
  const reportedOpen = useRef(false);
  const meshes = useMemo(() => {
    const result = new Map<string, Mesh>();
    scene.updateMatrixWorld(true);
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object.clone();
      if (object.parent) mesh.applyMatrix4(object.parent.matrixWorld);
      const original = object.material as MeshStandardMaterial;
      const material = original.clone();
      material.emissive.set("#ffffff");
      material.emissiveMap = material.map;
      material.emissiveIntensity = object.name.startsWith("Tabua") ? 0.03 : 0.12;
      material.transparent = editableWorkshopLayers.some(({ id }) => id === object.name);
      mesh.material = material;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      result.set(object.name, mesh);
    });
    for (const { id } of editableWorkshopLayers) {
      const duplicate = result.get(id)!.clone();
      duplicate.material = (duplicate.material as MeshStandardMaterial).clone();
      result.set(`extra-${id}`, duplicate);
    }
    return result;
  }, [scene]);

  useEffect(() => {
    onReady();
    return () => {
      // Geometrias/texturas pertencem ao cache do loader; só os materiais são privados.
      for (const mesh of meshes.values()) (mesh.material as MeshStandardMaterial).dispose();
    };
  }, [meshes, onReady]);

  useEffect(() => {
    if (!active) { amount.current.opening = 0; reportedOpen.current = false; }
    invalidate();
  }, [active, opened, quantities, reducedMotion, size, invalidate]);

  useFrame((_, delta) => {
    if (!root.current) return;
    const factor = reducedMotion ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.05));
    const state = amount.current;
    const openingFactor = reducedMotion ? 1 : 1 - Math.exp(-(intro ? 10 : 5) * Math.min(delta, 0.05));
    state.opening = MathUtils.lerp(state.opening, opened ? 1 : 0, openingFactor);
    if (Math.abs(state.opening - Number(opened)) < 0.001) state.opening = Number(opened);
    let settled = state.opening === Number(opened);
    for (const { id } of editableWorkshopLayers) {
      for (const slot of [0, 1] as const) {
        const target = quantities[id] > slot ? 1 : 0;
        const next = MathUtils.lerp(state.presence[id][slot], target, factor);
        state.presence[id][slot] = Math.abs(next - target) < 0.001 ? target : next;
        if (state.presence[id][slot] !== target) settled = false;
      }
    }
    const { positions, top } = workshopLayout(state.opening, state.presence);
    for (const placement of positions) {
      const mesh = meshes.get(placement.key)!;
      mesh.position.set(placement.x, placement.y, 0);
      mesh.rotation.z = placement.rotation;
      mesh.visible = placement.opacity > 0.002;
      (mesh.material as MeshStandardMaterial).opacity = placement.opacity;
    }
    const height = Math.max(top + 0.8, 8.7 / (size.width / size.height));
    const center = (top - 0.4) / 2;
    const orthographic = camera as OrthographicCamera;
    orthographic.position.set(0, center, 26);
    orthographic.lookAt(0, center, 0);
    orthographic.zoom = size.height / height;
    orthographic.updateProjectionMatrix();
    gl.domElement.dataset.portions = String(quantities.chicken);
    gl.domElement.dataset.ingredients = JSON.stringify(quantities);
    gl.domElement.dataset.open = String(state.opening === 1);
    gl.domElement.dataset.settled = String(settled);
    if (settled) gl.domElement.dataset.visibleLayers = positions.filter(({ opacity }) => opacity === 1).map(({ key }) => key).join(",");
    if (!opened) reportedOpen.current = false;
    // A entrada dos textos depende do fim real da abertura, não do tempo de download.
    if (opened && state.opening === 1 && !reportedOpen.current) {
      reportedOpen.current = true;
      onOpenComplete();
    }
    if (!settled) invalidate();
  });

  return <group ref={root} dispose={null}>
    {[...meshes].map(([name, mesh]) => <primitive key={name} object={mesh} />)}
  </group>;
}

export default function WorkshopScene(props: Props) {
  return <Canvas orthographic shadows="percentage" dpr={[1, 1.5]} frameloop={props.active ? "demand" : "never"}
    camera={{ position: [0, 2, 26], zoom: 55, near: 0.1, far: 80 }}
    gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    fallback={<p>A visualização 3D não está disponível neste navegador.</p>}>
    <ambientLight intensity={1.3} />
    <directionalLight position={[-5, 12, 9]} intensity={2} castShadow
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-7} shadow-camera-right={7}
      shadow-camera-top={18} shadow-camera-bottom={-3} shadow-bias={-0.001} />
    <directionalLight position={[6, 6, 4]} intensity={0.7} />
    <Suspense fallback={null}><Ingredients {...props} /></Suspense>
  </Canvas>;
}
