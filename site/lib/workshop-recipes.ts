import chicken from "./workshop-layers.json";
import beef from "./workshop-layers-bovino.json";
import rings from "./workshop-layers-onion-rings.json";
import { workshopIngredients, type WorkshopQuantities } from "./workshop-ingredients";

export const workshopRecipes = {
  "frango-crocante": { name: "Frango Crocante", model: "frango.glb", poster: "/media/frango-poster.webp", layers: chicken },
  "bovino-cheddar": { name: "Bovino com Cheddar", model: "bovino.glb", poster: "/media/bovino-poster.webp", layers: beef },
  "onion-rings": { name: "Onion Rings Burger", model: "onion-rings.glb", poster: "/media/workshop/onion-rings-poster.png", layers: rings },
} as const;

export type WorkshopRecipeId = keyof typeof workshopRecipes;

export function recipeIngredients(id: WorkshopRecipeId) {
  const names = new Set<string>(workshopRecipes[id].layers.layers.map(({ name }) => name));
  return workshopIngredients.filter(({ id }) => names.has(id));
}

export function recipeQuantities(id: WorkshopRecipeId): WorkshopQuantities {
  const available = recipeIngredients(id);
  return Object.fromEntries(workshopIngredients.map(({ id }) => [id, Number(available.some((item) => item.id === id))])) as WorkshopQuantities;
}
