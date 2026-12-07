"use client";

import type { Dispatch } from "react";
import { comboSizes, sizeNames, sideNames, type ComboAction, type ComboState, type ComboTab, type SideId } from "@/lib/workshop-combo";

function PortionControl({ name, quantity, onChange, disabled = false, unit = "porções" }: {
  name: string; quantity: number; onChange: (delta: number) => void; disabled?: boolean; unit?: string;
}) {
  return quantity === 0 ? <button type="button" className="combo-add" disabled={disabled} onClick={() => onChange(1)} aria-label={`Adicionar ${name.toLowerCase()}`}>Adicionar</button>
    : <div className="workshop-stepper" role="group" aria-label={`Quantidade de ${name.toLowerCase()}`}>
      <button type="button" aria-label={`Retirar ${name.toLowerCase()}`} onClick={() => onChange(-1)}>−</button>
      <output aria-label={`${unit} de ${name.toLowerCase()}`} aria-live="polite">{quantity}</output>
      <button type="button" aria-label={`Adicionar ${name.toLowerCase()}`} disabled={quantity >= 2} onClick={() => onChange(1)}>+</button>
    </div>;
}

export function ComboControls({ tab, combo, dispatch }: { tab: Exclude<ComboTab, "burger">; combo: ComboState; dispatch: Dispatch<ComboAction> }) {
  return <>
    <p className="workshop-toolbox-hint">{tab === "sides" ? "Escolha o tamanho. Batata e nuggets podem ir juntos." : "Um copo gelado para acompanhar sua criação."}</p>
    <label className="combo-decline">
      <input type="checkbox" checked={tab === "sides" ? combo.noSides : combo.noDrink}
        onChange={(event) => dispatch({ type: tab === "sides" ? "no-sides" : "no-drink", checked: event.target.checked })} />
      {tab === "sides" ? "Não quero acompanhamentos" : "Não quero bebida"}
    </label>
    <div className={`combo-products ${tab === "drink" ? "combo-products-drink" : ""}`}>
      {tab === "sides" ? (["fries", "nuggets"] as const).map((id: SideId) => {
        const item = combo[id];
        return <article className="combo-product" key={id}>
          <div className="combo-product-image"><img src={`/media/workshop/combo/front/${id}-${item.size ?? "medium"}.png`}
            alt={`${sideNames[id]} em cesta metálica vista de frente`} width="360" height="320" loading="lazy" /></div>
          <h4>{sideNames[id]}</h4>
          <label className="combo-size">Tamanho
            <select value={item.size ?? ""} onChange={(event) => dispatch({ type: "size", id, size: event.target.value as typeof comboSizes[number] })}>
              <option value="" disabled>Escolha o tamanho</option>
              {comboSizes.map((size) => <option key={size} value={size}>{sizeNames[size]}</option>)}
            </select>
          </label>
          <PortionControl name={sideNames[id]} quantity={item.quantity} disabled={item.size === null} onChange={(delta) => dispatch({ type: "side", id, delta })} />
          <p className="workshop-tool-unit">{item.quantity > 0 ? `${item.quantity} ${item.quantity === 1 ? "porção" : "porções"}` : "Até 2 porções"}</p>
        </article>;
      }) : <article className="combo-product">
        <div className="combo-product-image combo-soda-image"><img src="/media/workshop/combo/soda.png" alt="Copo de refrigerante com gelo e canudos" width="260" height="420" loading="lazy" /></div>
        <h4>Refrigerante</h4><p className="workshop-toolbox-hint">Copo com gelo · tamanho único</p>
        <PortionControl name="refrigerante" quantity={combo.soda} unit="Unidades" onChange={(delta) => dispatch({ type: "soda", delta })} />
        <p className="workshop-tool-unit">{combo.soda > 0 ? `${combo.soda} ${combo.soda === 1 ? "unidade" : "unidades"}` : "Até 2 unidades"}</p>
      </article>}
    </div>
    <p className="combo-demo-note">Apresentação demonstrativa. Preços e combos serão definidos depois.</p>
  </>;
}
