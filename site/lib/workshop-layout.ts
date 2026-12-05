import configuration from "./workshop-layers.json";
import type { WorkshopIngredientId } from "./workshop-ingredients";

export type LayerPresence = Record<WorkshopIngredientId, [number, number]>;
export type LayerPlacement = { key: string; x: number; y: number; opacity: number; rotation: number };

export const editableWorkshopLayers = configuration.layers
  .filter((layer) => layer.name !== "bottom" && layer.name !== "top")
  .map((layer) => {
    const index = configuration.layers.indexOf(layer);
    return { ...layer, id: layer.name as WorkshopIngredientId,
      closedSpacing: layer.name === "chicken" ? 0.88 : layer.closed - configuration.layers[index - 1].closed };
  });

export function initialLayerPresence(): LayerPresence {
  return Object.fromEntries(editableWorkshopLayers.map(({ id }) => [id, [1, 0]])) as LayerPresence;
}

export function workshopLayout(opening: number, presence: LayerPresence) {
  const positions: LayerPlacement[] = [];
  let shift = 0;
  for (const layer of configuration.layers) {
    const base = layer.closed + (layer.opened - layer.closed) * opening + opening * 0.45 + shift;
    const editable = editableWorkshopLayers.find(({ id }) => id === layer.name);
    if (!editable) {
      positions.push({ key: layer.name, x: 0, y: base, opacity: 1, rotation: 0 });
      continue;
    }
    const [first, second] = presence[editable.id];
    const spacing = editable.closedSpacing + (layer.height + 0.16 - editable.closedSpacing) * opening;
    positions.push({ key: layer.name, x: -(1 - first) * 5, y: base, opacity: first, rotation: (1 - first) * 0.12 });
    positions.push({ key: `extra-${layer.name}`, x: (1 - second) * 5, y: base + spacing, opacity: second, rotation: -(1 - second) * 0.12 });
    // Cada porção ocupa seu próprio espaço; retirar uma camada fecha o vão acima dela.
    shift += (first + second - 1) * spacing;
  }
  const last = configuration.layers[configuration.layers.length - 1];
  const top = 4.7 + (last.opened + last.height / 2 + 0.9 - 4.7) * opening + shift;
  return { positions, top };
}
