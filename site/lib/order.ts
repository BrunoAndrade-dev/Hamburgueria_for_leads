import { comboItems, type ComboState } from './workshop-combo';
import { recipeIngredients, workshopRecipes, type WorkshopRecipeId } from './workshop-recipes';
import type { WorkshopQuantities } from './workshop-ingredients';

export type BurgerDraft = { recipeId: WorkshopRecipeId; quantities: WorkshopQuantities; combo: ComboState };
export type BagItem = BurgerDraft & { id: string; quantity: number };
export type OrderDetails = {
  fulfillment: '' | 'delivery' | 'pickup'; payment: '' | 'pix' | 'card' | 'cash';
  name: string; phone: string; cep: string; street: string; number: string;
  complement: string; neighborhood: string; city: string; state: string;
  change: '' | 'yes' | 'no'; changeFor: string;
};
export function initialOrder(): OrderDetails {
  return { fulfillment: '', payment: '', name: '', phone: '', cep: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '', change: '', changeFor: '' };
}
export function copyDraft(draft: BurgerDraft): BurgerDraft {
  return { recipeId: draft.recipeId, quantities: { ...draft.quantities }, combo: { ...draft.combo, fries: { ...draft.combo.fries }, nuggets: { ...draft.combo.nuggets } } };
}
export function saveBagItem(items: BagItem[], draft: BurgerDraft, id: string): BagItem[] {
  const previous = items.find(item => item.id === id);
  const item = { ...copyDraft(draft), id, quantity: previous?.quantity ?? 1 };
  return previous ? items.map(current => current.id === id ? item : current) : [...items, item];
}
export function describeDraft(draft: BurgerDraft): string[] {
  return ['Pão incluído', ...recipeIngredients(draft.recipeId).map(({ id, name }) =>
    draft.quantities[id] === 0 ? `Sem ${name.toLowerCase()}` : `${name}: ${draft.quantities[id]} ${draft.quantities[id] === 1 ? 'porção' : 'porções'}`),
    ...comboItems(draft.combo).items.map(item => `${item.label}: ${item.quantity} ${item.id === 'soda' ? item.quantity === 1 ? 'unidade' : 'unidades' : item.quantity === 1 ? 'porção' : 'porções'}`),
    ...(draft.combo.noSides ? ['Sem acompanhamentos'] : []), ...(draft.combo.noDrink ? ['Sem bebida'] : [])];
}
export function orderErrors(order: OrderDetails): string[] {
  const errors: string[] = [];
  if (!order.fulfillment) errors.push('Escolha delivery ou retirada.');
  if (!order.name.trim()) errors.push('Informe seu nome.');
  if (!/^\d{10,11}$/.test(order.phone.replace(/\D/g, ''))) errors.push('Informe um telefone com DDD (10 ou 11 dígitos).');
  if (order.fulfillment === 'delivery') {
    if (order.cep.replace(/\D/g, '').length !== 8) errors.push('Informe um CEP com 8 dígitos.');
    for (const [field, label] of [['street', 'rua'], ['number', 'número (ou S/N)'], ['neighborhood', 'bairro'], ['city', 'cidade']] as const)
      if (!order[field].trim()) errors.push(`Informe ${label}.`);
    if (!/^[A-Za-z]{2}$/.test(order.state.trim())) errors.push('Informe a UF com duas letras.');
  }
  if (!order.payment) errors.push('Escolha a forma de pagamento.');
  if (order.payment === 'cash') {
    if (!order.change) errors.push('Informe se precisa de troco.');
    if (order.change === 'yes' && !/^\d+(?:[.,]\d{1,2})?$/.test(order.changeFor.trim())) errors.push('Informe um valor válido para o troco.');
    else if (order.change === 'yes' && Number(order.changeFor.replace(',', '.')) <= 0) errors.push('O valor para troco deve ser maior que zero.');
  }
  return errors;
}
export function orderMessage(items: BagItem[], order: OrderDetails): string {
  const lines = ['Olá, Brasa Burger! Quero fazer este pedido:', ''];
  items.forEach((item, index) => lines.push(`${index + 1}. ${item.quantity} × ${workshopRecipes[item.recipeId].name}`, ...describeDraft(item).map(line => `   • ${line}`), ''));
  lines.push(`Modalidade: ${order.fulfillment === 'delivery' ? 'Delivery' : order.fulfillment === 'pickup' ? 'Retirada no estabelecimento' : 'A definir'}`, `Nome: ${order.name.trim() || 'A informar'}`, `Telefone: ${order.phone.trim() || 'A informar'}`);
  if (order.fulfillment === 'delivery') lines.push(`Endereço: ${order.street}, ${order.number}${order.complement.trim() ? ` — ${order.complement.trim()}` : ''}`, `Bairro: ${order.neighborhood}`, `Cidade: ${order.city}/${order.state.toUpperCase()} — CEP: ${order.cep}`);
  lines.push(`Pagamento: ${({ pix: 'Pix', card: 'Cartão', cash: 'Dinheiro', '': 'A definir' })[order.payment]}`);
  if (order.payment === 'cash') lines.push(order.change === 'yes' ? `Preciso de troco para R$ ${order.changeFor}.` : order.change === 'no' ? 'Não preciso de troco.' : 'Troco: a definir.');
  lines.push('', 'Por favor, confirme a disponibilidade e os valores do pedido.');
  return lines.join('\n');
}
export function whatsappUrl(phone: string | null, message: string): string | null {
  const digits = phone?.replace(/\D/g, '');
  return digits && /^\d{12,13}$/.test(digits) ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}
