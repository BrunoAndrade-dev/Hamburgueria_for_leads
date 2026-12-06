export const workshopIngredients = [
  { id: "chicken", name: "Frango empanado", image: "frango-tool.png", width: 385, height: 181, min: 1, max: 2 },
  { id: "beef", name: "Carne bovina", image: "beef-tool.png", width: 391, height: 180, min: 1, max: 2 },
  { id: "rings", name: "Onion rings", image: "rings-tool.png", width: 2172, height: 724, min: 0, max: 2 },
  { id: "bacon", name: "Bacon", image: "bacon-tool.png", width: 395, height: 140, min: 0, max: 2 },
  { id: "lettuce", name: "Alface", image: "alface-tool.png", width: 395, height: 179, min: 0, max: 2 },
  { id: "tomato", name: "Tomate", image: "tomate-tool.png", width: 376, height: 133, min: 0, max: 2 },
  { id: "onion", name: "Cebola", image: "cebola-tool.png", width: 388, height: 126, min: 0, max: 2 },
  { id: "cheese", name: "Queijo", image: "queijo-tool.png", width: 379, height: 153, min: 0, max: 2 },
] as const;

export type WorkshopIngredientId = typeof workshopIngredients[number]["id"];
export type WorkshopQuantities = Record<WorkshopIngredientId, number>;

export const initialWorkshopQuantities: WorkshopQuantities = {
  chicken: 1, beef: 0, rings: 0, bacon: 1, lettuce: 1, tomato: 1, onion: 1, cheese: 1,
};
