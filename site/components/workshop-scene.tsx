"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MathUtils, Mesh, MeshStandardMaterial, OrthographicCamera, type Group } from "three";
import { getEditableLayers, initialLayerPresence, workshopLayout } from "@/lib/workshop-layout";
import { workshopRecipes, type WorkshopRecipeId } from "@/lib/workshop-recipes";
import type { WorkshopQuantities } from "@/lib/workshop-ingredients";

import { ComboScene, type ComboPresentation } from "./combo-scene";
import { comboItems, type ComboState } from "@/lib/workshop-combo";

type Props = {
  combo: ComboState;
  comboExpanded: boolean;
  onComboReady: () => void;
  recipeId: WorkshopRecipeId;
  selection: number;
  active: boolean;
  intro: boolean;
  opened: boolean;
  quantities: WorkshopQuantities;
  reducedMotion: boolean;
  onReady: (selection: number) => void;
  onError: () => void;
  onOpenComplete: (selection: number) => void;
};

function Ingredients({ combo, comboExpanded, presentation, recipeId, selection, active, intro, opened, quantities, reducedMotion, onReady, onError, onOpenComplete }: Props & { presentation: RefObject<ComboPresentation> }) {
  const recipe = workshopRecipes[recipeId];
  const editableWorkshopLayers = useMemo(() => getEditableLayers(recipe.layers), [recipe]);
  const { scene } = useLoader(GLTFLoader, `/media/workshop/${recipe.model}`);
  const { camera, size, invalidate, gl, scene: renderScene } = useThree();
  const root = useRef<Group>(null);
  const amount = useRef({ opening: 0, elapsed: 0, expansion: 0, boardWidth: 7.5, burgerX: 0, presence: initialLayerPresence(recipe.layers) });
  const reportedOpen = useRef(false);
  const warmup = useRef({ selection, compiled: false, reported: false });
  const readyFrame = useRef<number | null>(null);
  const meshes = useMemo(() => {
    const result = new Map<string, Mesh>();
    scene.updateMatrixWorld(true);
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object.clone();
      const isBoard = object.name.startsWith("Tabua") || object.parent?.name === "Tabua";
      mesh.userData.isBoard = isBoard;
      if (object.parent) mesh.applyMatrix4(object.parent.matrixWorld);
      const original = object.material as MeshStandardMaterial;
      const material = original.clone();
      material.emissive.set("#ffffff");
      material.emissiveMap = material.map;
      material.emissiveIntensity = isBoard ? 0.03 : 0.12;
      material.transparent = editableWorkshopLayers.some(({ id }) => id === object.name);
      mesh.material = material;
      mesh.userData.boardScaleX = mesh.scale.x;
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
  }, [scene, editableWorkshopLayers]);

  useEffect(() => () => {
    // Geometrias/texturas pertencem ao cache do loader; só os materiais são privados.
    for (const mesh of meshes.values()) (mesh.material as MeshStandardMaterial).dispose();
  }, [meshes]);

  useEffect(() => {
    let cancelled = false;
    amount.current = { opening: 0, elapsed: 0, expansion: 0, boardWidth: 7.5, burgerX: 0, presence: initialLayerPresence(recipe.layers) };
    reportedOpen.current = false;
    warmup.current = { selection, compiled: false, reported: false };
    gl.domElement.dataset.prepared = "false";
    // Mantemos o Canvas e antecipamos upload de texturas/compilação antes do fade.
    for (const mesh of meshes.values()) {
      const material = mesh.material as MeshStandardMaterial;
      if (material.map) gl.initTexture(material.map);
    }
    void gl.compileAsync(renderScene, camera).then(() => {
      if (cancelled) return;
      warmup.current.compiled = true;
      invalidate();
    }).catch(() => { if (!cancelled) onError(); });
    invalidate();
    return () => {
      cancelled = true;
      if (readyFrame.current !== null) cancelAnimationFrame(readyFrame.current);
      readyFrame.current = null;
    };
  }, [selection, recipe, meshes, gl, renderScene, camera, invalidate, onError]);

  useEffect(() => {
    if (!active) { amount.current.opening = 0; amount.current.elapsed = 0; reportedOpen.current = false; }
    invalidate();
  }, [active, opened, quantities, combo, comboExpanded, reducedMotion, size, invalidate]);

  useFrame((_, delta) => {
    if (!root.current || warmup.current.selection !== selection) return;
    const factor = reducedMotion ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.05));
    const state = amount.current;
    const targetOpened = opened && warmup.current.reported;
    if (reducedMotion) state.opening = Number(targetOpened);
    else if (intro && targetOpened) {
      state.elapsed = Math.min(0.95, state.elapsed + Math.min(delta, 0.05));
      state.opening = MathUtils.smootherstep(state.elapsed, 0, 0.95);
    } else state.opening = MathUtils.lerp(state.opening, Number(targetOpened), factor);
    if (Math.abs(state.opening - Number(targetOpened)) < 0.001) state.opening = Number(targetOpened);
    let settled = state.opening === Number(targetOpened);
    const layout = comboItems(combo);
    const expandedTarget = comboExpanded && state.opening < .08 ? 1 : 0;
    const nextExpansion = MathUtils.lerp(state.expansion, expandedTarget, factor);
    state.expansion = Math.abs(nextExpansion - expandedTarget) < .001 ? expandedTarget : nextExpansion;
    const widthTarget = 7.5 + (layout.boardWidth - 7.5) * state.expansion;
    const xTarget = layout.burgerX * state.expansion;
    state.boardWidth = MathUtils.lerp(state.boardWidth, widthTarget, factor);
    state.burgerX = MathUtils.lerp(state.burgerX, xTarget, factor);
    if (Math.abs(state.boardWidth - widthTarget) < .001) state.boardWidth = widthTarget;
    if (Math.abs(state.burgerX - xTarget) < .001) state.burgerX = xTarget;
    if (state.expansion !== expandedTarget || state.boardWidth !== widthTarget || state.burgerX !== xTarget) settled = false;
    presentation.current = { expansion: state.expansion, opening: state.opening };
    for (const [name, mesh] of meshes) if (mesh.userData.isBoard) mesh.scale.x = mesh.userData.boardScaleX * state.boardWidth / 7.5;
    for (const { id } of editableWorkshopLayers) {
      for (const slot of [0, 1] as const) {
        const target = quantities[id] > slot ? 1 : 0;
        const next = MathUtils.lerp(state.presence[id][slot], target, factor);
        state.presence[id][slot] = Math.abs(next - target) < 0.001 ? target : next;
        if (state.presence[id][slot] !== target) settled = false;
      }
    }
    const { positions, top } = workshopLayout(state.opening, state.presence, recipe.layers);
    for (const placement of positions) {
      const mesh = meshes.get(placement.key)!;
      mesh.position.set(placement.x + state.burgerX, placement.y, 0);
      mesh.rotation.z = placement.rotation;
      mesh.visible = placement.opacity > 0.002;
      (mesh.material as MeshStandardMaterial).opacity = placement.opacity;
    }
    const height = Math.max(top + 0.8, (state.boardWidth + 1.2) / (size.width / size.height));
    const center = (top - 0.4) / 2;
    const orthographic = camera as OrthographicCamera;
    orthographic.position.set(0, center, 26);
    orthographic.lookAt(0, center, 0);
    orthographic.zoom = size.height / height;
    orthographic.updateProjectionMatrix();
    gl.domElement.dataset.boardWidth = state.boardWidth.toFixed(2);
    gl.domElement.dataset.comboExpanded = String(state.expansion === 1);
    gl.domElement.dataset.recipe = recipeId;
    gl.domElement.dataset.portions = String(quantities.chicken || quantities.beef);
    gl.domElement.dataset.ingredients = JSON.stringify(quantities);
    gl.domElement.dataset.open = String(state.opening === 1);
    gl.domElement.dataset.settled = String(settled);
    if (settled) gl.domElement.dataset.visibleLayers = positions.filter(({ opacity }) => opacity === 1).map(({ key }) => key).join(",");
    if (!opened) reportedOpen.current = false;
    // A entrada dos textos depende do fim real da abertura, não do tempo de download.
    if (opened && state.opening === 1 && !reportedOpen.current) {
      reportedOpen.current = true;
      onOpenComplete(selection);
    }
    if (warmup.current.compiled && !warmup.current.reported && readyFrame.current === null) {
      // Este callback roda depois que o quadro fechado desta passagem foi desenhado.
      readyFrame.current = requestAnimationFrame(() => {
        readyFrame.current = null;
        if (warmup.current.selection !== selection) return;
        warmup.current.reported = true;
        gl.domElement.dataset.prepared = "true";
        onReady(selection);
        invalidate();
      });
    }
    if (!settled) invalidate();
  });

  return <group ref={root} dispose={null}>
    {[...meshes].map(([name, mesh]) => <primitive key={name} object={mesh} />)}
  </group>;
}

export function preloadWorkshopRecipe(id: WorkshopRecipeId) {
  useLoader.preload(GLTFLoader, `/media/workshop/${workshopRecipes[id].model}`);
}

export default function WorkshopScene(props: Props) {
  const presentation = useRef<ComboPresentation>({ expansion: 0, opening: 0 });
  const [loadCombo, setLoadCombo] = useState(false);
  useEffect(() => { if (props.comboExpanded) setLoadCombo(true); }, [props.comboExpanded]);
  return <Canvas orthographic shadows="percentage" dpr={[1, 1.5]} frameloop="demand"
    camera={{ position: [0, 2, 26], zoom: 55, near: 0.1, far: 80 }}
    gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    fallback={<p>A visualização 3D não está disponível neste navegador.</p>}>
    <ambientLight intensity={1.3} />
    <directionalLight position={[-5, 12, 9]} intensity={2} castShadow
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10}
      shadow-camera-top={18} shadow-camera-bottom={-3} shadow-bias={-0.001} />
    <directionalLight position={[6, 6, 4]} intensity={0.7} />
    <Suspense fallback={null}><Ingredients key={props.recipeId} {...props} presentation={presentation} /></Suspense>
    {loadCombo && <Suspense fallback={null}><ComboScene combo={props.combo} expanded={props.comboExpanded} reducedMotion={props.reducedMotion}
      presentation={presentation} onReady={props.onComboReady} onError={props.onError} /></Suspense>}
  </Canvas>;
}
