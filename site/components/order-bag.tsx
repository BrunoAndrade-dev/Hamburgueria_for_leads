"use client";

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { describeDraft, initialOrder, orderErrors, orderMessage, whatsappUrl, type BagItem, type OrderDetails } from '@/lib/order';
import { workshopRecipes } from '@/lib/workshop-recipes';
import { restaurant } from '@/lib/content';

type Props = { open: boolean; items: BagItem[]; onClose: () => void; onEdit: (item: BagItem) => void; onRemove: (id: string) => void; onQuantity: (id: string, delta: number) => void };
export function OrderBag({ open, items, onClose, onEdit, onRemove, onQuantity }: Props) {
  const reducedMotion = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const [order, setOrder] = useState(initialOrder);
  const [reviewed, setReviewed] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const errors = orderErrors(order);
  const message = orderMessage(items, order);
  const link = items.length && errors.length === 0 ? whatsappUrl(restaurant.phone, message) : null;
  const update = (field: keyof OrderDetails, value: string) => { setOrder(current => ({ ...current, [field]: value })); setReviewed(false); };
  useEffect(() => {
    const element = dialog.current;
    if (!element || !open) return;
    element.showModal();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { element.close(); document.documentElement.style.overflow = overflow; };
  }, [open]);
  useEffect(() => { setReviewed(false); }, [items]);
  const input = (field: keyof OrderDetails, label: string, autoComplete: string, required = true) => <label className={field === 'street' || field === 'complement' ? 'bag-field bag-field-wide' : 'bag-field'} key={field}>
    <span>{label}{!required ? ' (opcional)' : ''}</span>
    <input name={field} value={order[field]} required={required} autoComplete={autoComplete}
      type={field === 'phone' ? 'tel' : 'text'} inputMode={field === 'cep' || field === 'changeFor' ? 'decimal' : undefined}
      maxLength={field === 'state' ? 2 : field === 'phone' ? 20 : field === 'cep' ? 9 : 160}
      onChange={event => update(field, event.target.value)} />
  </label>;
  return <dialog ref={dialog} className="order-bag" aria-labelledby="bag-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="bag-heading"><div><p className="eyebrow">FEITO DO SEU JEITO</p><h2 id="bag-title">Sua sacola.</h2></div><button type="button" className="bag-close" onClick={onClose} aria-label="Fechar sacola" autoFocus>×</button></div>
    {!items.length ? <div className="bag-empty"><p>Sua próxima mordida começa na oficina.</p><button className="button button-primary" onClick={() => { onClose(); document.getElementById('camadas')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' }); }}>Montar meu hambúrguer</button></div> : <>
      <ul className="bag-items">{items.map((item, index) => <li key={item.id}>
        <div className="bag-item-title"><img src={workshopRecipes[item.recipeId].poster} alt="" width="100" height="70" /><div><span className="eyebrow">COMBINAÇÃO {index + 1}</span><h3>{workshopRecipes[item.recipeId].name}</h3></div></div>
        <details><summary>Ingredientes e acompanhamentos</summary><ul>{describeDraft(item).map(line => <li key={line}>{line}</li>)}</ul></details>
        <div className="bag-item-actions"><div className="workshop-stepper" role="group" aria-label={`Quantidade da combinação ${index + 1}`}>
          <button type="button" disabled={item.quantity <= 1} onClick={() => onQuantity(item.id, -1)} aria-label={`Diminuir combinação ${index + 1}`}>−</button><output aria-live="polite">{item.quantity}</output><button type="button" onClick={() => onQuantity(item.id, 1)} aria-label={`Aumentar combinação ${index + 1}`}>+</button>
        </div><button type="button" className="text-link" onClick={() => onEdit(item)} aria-label={`Editar combinação ${index + 1}`}>Editar</button><button type="button" className="text-link" onClick={() => onRemove(item.id)} aria-label={`Remover combinação ${index + 1}`}>Remover</button></div>
      </li>)}</ul>
      <p className="bag-note">Os valores e a disponibilidade serão confirmados pelo restaurante no WhatsApp.</p>
      <form noValidate onSubmit={event => { event.preventDefault(); setAttempted(true); setReviewed(errors.length === 0); requestAnimationFrame(() => summary.current?.focus()); }}>
        <fieldset><legend>Como você quer receber?</legend><div className="bag-choices">{[['delivery', 'Delivery'], ['pickup', 'Retirada']] .map(([value, label]) => <label key={value}><input type="radio" name="fulfillment" value={value} checked={order.fulfillment === value} onChange={() => update('fulfillment', value)} required />{label}</label>)}</div></fieldset>
        {order.fulfillment === 'pickup' && <p className="bag-note">Pedido para retirada no estabelecimento. Combine o horário pelo WhatsApp.</p>}
        <fieldset><legend>Seus dados</legend><div className="bag-fields">{input('name', 'Nome', 'name')}{input('phone', 'Telefone com DDD', 'tel-national')}</div></fieldset>
        {order.fulfillment === 'delivery' && <fieldset><legend>Endereço de entrega</legend><div className="bag-fields">
          {input('cep', 'CEP', 'postal-code')}{input('city', 'Cidade', 'address-level2')}{input('state', 'UF', 'address-level1')}{input('neighborhood', 'Bairro', 'address-level3')}{input('street', 'Rua / avenida', 'address-line1')}{input('number', 'Número ou S/N', 'off')}{input('complement', 'Complemento', 'address-line2', false)}
        </div></fieldset>}
        <fieldset><legend>Forma de pagamento</legend><div className="bag-choices">{[['pix', 'Pix'], ['card', 'Cartão'], ['cash', 'Dinheiro']].map(([value, label]) => <label key={value}><input type="radio" name="payment" checked={order.payment === value} onChange={() => update('payment', value)} required />{label}</label>)}</div></fieldset>
        {order.payment === 'cash' && <fieldset><legend>Precisa de troco?</legend><div className="bag-choices">{[['no', 'Não'], ['yes', 'Sim']].map(([value, label]) => <label key={value}><input type="radio" name="change" checked={order.change === value} onChange={() => update('change', value)} required />{label}</label>)}</div>{order.change === 'yes' && input('changeFor', 'Troco para qual valor? (R$)', 'off')}</fieldset>}
        <button type="submit" className="button button-primary">Revisar pedido</button>
        <div className="bag-review"><h3 ref={summary} tabIndex={-1}>{reviewed ? 'Pedido pronto para conferir' : 'Resumo para o WhatsApp'}</h3>
          {attempted && errors.length > 0 && <ul className="bag-errors" role="alert">{errors.map(error => <li key={error}>{error}</li>)}</ul>}
          <details open={reviewed}><summary>Ver mensagem do pedido</summary><pre>{message}</pre></details>
          {reviewed && link ? <a className="button button-primary" href={link} target="_blank" rel="noopener noreferrer">Continuar no WhatsApp</a> : <button type="button" className="button button-primary" disabled aria-describedby="whatsapp-status">Continuar no WhatsApp</button>}
          <p id="whatsapp-status" className="bag-note">{restaurant.phone === null ? 'WhatsApp indisponível por enquanto. O número do restaurante ainda será cadastrado.' : 'Revise os dados para continuar. Você confirma o envio da mensagem no WhatsApp.'}</p>
        </div>
      </form>
    </>}
  </dialog>;
}
