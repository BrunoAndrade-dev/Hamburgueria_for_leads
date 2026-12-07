export const comboSizes = ["small", "medium", "large"] as const;
export type ComboSize = typeof comboSizes[number];
export type SideId = "fries" | "nuggets";
export type ComboTab = "burger" | "sides" | "drink";
export const sizeNames: Record<ComboSize, string> = { small: "Pequena", medium: "Média", large: "Grande" };
export const sideNames: Record<SideId, string> = { fries: "Batata frita", nuggets: "Nuggets" };
export type SideChoice = { size: ComboSize | null; quantity: number };
export type ComboState = { fries: SideChoice; nuggets: SideChoice; soda: number; noSides: boolean; noDrink: boolean };
export type ComboAction =
  | { type: "restore"; state: ComboState }
  | { type: "size"; id: SideId; size: ComboSize }
  | { type: "side"; id: SideId; delta: number }
  | { type: "soda"; delta: number }
  | { type: "no-sides"; checked: boolean }
  | { type: "no-drink"; checked: boolean };

export function initialCombo(): ComboState {
  return { fries: { size: null, quantity: 0 }, nuggets: { size: null, quantity: 0 }, soda: 0, noSides: false, noDrink: false };
}

const clamp = (value: number) => Math.max(0, Math.min(2, value));

export function comboReducer(state: ComboState, action: ComboAction): ComboState {
  switch (action.type) {
    case "restore": return { ...action.state, fries: { ...action.state.fries }, nuggets: { ...action.state.nuggets } };
    case "size": return { ...state, noSides: false, [action.id]: { ...state[action.id], size: action.size } };
    case "side": return state[action.id].size === null ? state : {
      ...state, noSides: false, [action.id]: { ...state[action.id], quantity: clamp(state[action.id].quantity + action.delta) },
    };
    case "soda": return { ...state, noDrink: false, soda: clamp(state.soda + action.delta) };
    case "no-sides": return { ...state, noSides: action.checked,
      fries: { ...state.fries, quantity: 0 }, nuggets: { ...state.nuggets, quantity: 0 } };
    case "no-drink": return { ...state, noDrink: action.checked, soda: 0 };
  }
}

export function comboDecisions(state: ComboState) {
  const sides = state.noSides || state.fries.quantity > 0 || state.nuggets.quantity > 0;
  const drink = state.noDrink || state.soda > 0;
  return { sides, drink, complete: sides && drink };
}

export function comboItems(state: ComboState) {
  const items: { id: string; label: string; quantity: number; x: number }[] = [];
  const bothSides = state.fries.quantity > 0 && state.nuggets.quantity > 0;
  for (const id of ["fries", "nuggets"] as const) {
    const item = state[id];
    if (item.quantity > 0 && item.size) items.push({ id: `${id}-${item.size}`,
      label: `${sideNames[id]} · ${sizeNames[item.size].toLowerCase()}`, quantity: item.quantity,
      x: bothSides ? id === "fries" ? -5.2 : -2.8 : -3.4 });
  }
  if (state.soda > 0) items.push({ id: "soda", label: "Refrigerante", quantity: state.soda, x: bothSides ? 4.2 : 3.6 });
  return { items, boardWidth: bothSides ? 15.5 : 12.5, burgerX: bothSides ? 0.7 : 0 };
}
