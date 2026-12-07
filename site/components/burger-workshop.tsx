"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useReducer, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { type WorkshopIngredientId } from "@/lib/workshop-ingredients";

import { recipeIngredients, recipeQuantities, workshopRecipes, type WorkshopRecipeId } from "@/lib/workshop-recipes";

import { ComboControls } from "./combo-controls";
import { comboReducer, initialCombo, comboDecisions, comboItems, type ComboTab } from "@/lib/workshop-combo";

import type { BurgerDraft } from "@/lib/order";

type BagProps = { draft: BurgerDraft | null; fresh: boolean; editing: boolean; onSave: (draft: BurgerDraft) => void; onCancel: () => void };

const WorkshopScene = dynamic(() => import("./workshop-scene"), { ssr: false });

export function prepareWorkshopRecipe(id: WorkshopRecipeId) {
  void import("./workshop-scene").then(({ preloadWorkshopRecipe }) => preloadWorkshopRecipe(id)).catch(() => undefined);
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function BurgerWorkshop({ reducedMotion, recipeId, selection, ...bag }: { reducedMotion: boolean; recipeId: WorkshopRecipeId; selection: number } & BagProps) {
  const section = useRef<HTMLElement>(null);
  const active = useInView(section, { amount: 0.1 });
  const near = useInView(section, { margin: "200px", once: true });
  return <section ref={section} id="camadas" className="scene scene-workshop" aria-label="Oficina Brasa">
    <div className="workshop-transition">
      <WorkshopContents reducedMotion={reducedMotion} recipeId={recipeId} selection={selection} active={active} near={near} {...bag} />
    </div>
  </section>;
}

function WorkshopContents({ reducedMotion, recipeId, active, near, selection, draft, fresh, editing, onSave, onCancel }: { reducedMotion: boolean; recipeId: WorkshopRecipeId; active: boolean; near: boolean; selection: number } & BagProps) {
  const recipe = workshopRecipes[recipeId];
  const workshopIngredients = recipeIngredients(recipeId);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [preparedSelection, setPreparedSelection] = useState<number | null>(null);
  const ready = preparedSelection === selection;
  const [comboReady, setComboReady] = useState(false);
  const onComboReady = useCallback(() => setComboReady(true), []);
  const [failed, setFailed] = useState(false);
  const [quantities, setQuantities] = useState(() => recipeQuantities(recipeId));
  const [lastEdited, setLastEdited] = useState<WorkshopIngredientId | null>(null);
  const [opened, setOpened] = useState(false);
  const [tab, setTab] = useState<ComboTab>("burger");
  const [combo, dispatchCombo] = useReducer(comboReducer, undefined, initialCombo);
  const [preview, setPreview] = useState(false);
  const decisions = comboDecisions(combo);
  const comboExpanded = tab !== "burger" || preview;
  const extras = comboItems(combo).items;
  const tabs = [{ id: "burger", name: "Hambúrguer" }, { id: "sides", name: "Acompanhamentos" }, { id: "drink", name: "Bebida" }] as const;
  const chooseTab = (next: ComboTab) => { setTab(next); setPreview(false); setOpened(next === "burger"); };

  const [entry, setEntry] = useState<"burger" | "text" | "tools">("burger");
  const onReady = useCallback((version: number) => setPreparedSelection(version), []);
  const onError = useCallback(() => setFailed(true), []);
  const onOpenComplete = useCallback((version: number) => {
    if (version === selection) setEntry((current) => current === "burger" ? "text" : current);
  }, [selection]);
  const showText = active && (entry !== "burger" || reducedMotion);
  const showTools = active && (entry === "tools" || reducedMotion);

  const changeQuantity = (id: WorkshopIngredientId, delta: number) => {
    if (!ready || failed || !showTools) return;
    const ingredient = workshopIngredients.find((item) => item.id === id)!;
    setQuantities((current) => ({ ...current,
      [id]: Math.min(ingredient.max, Math.max(ingredient.min, current[id] + delta)),
    }));
    setLastEdited(id);
    setPreview(false);
    if (delta > 0) setOpened(true);
  };
  const description = workshopIngredients.filter(({ id }) => quantities[id] > 0)
    .map(({ id, name }) => `${quantities[id]} ${quantities[id] === 1 ? "porção" : "porções"} de ${name.toLowerCase()}`).join(", ");
  const editedIngredient = workshopIngredients.find(({ id }) => id === lastEdited);
  const summary = editedIngredient
    ? quantities[editedIngredient.id] === 0 ? `Sem ${editedIngredient.name.toLowerCase()} na sua combinação.`
      : `${editedIngredient.name}: ${quantities[editedIngredient.id]} ${quantities[editedIngredient.id] === 1 ? "porção" : "porções"} na sua combinação.`
    : "Cada ingrediente começa com uma porção. Monte do seu jeito.";

  useEffect(() => {
    setQuantities(draft ? { ...draft.quantities } : recipeQuantities(recipeId));
    if (draft || fresh) dispatchCombo({ type: "restore", state: draft?.combo ?? initialCombo() });
    setLastEdited(null);
    setTab("burger");
    setPreview(false);
    setOpened(false);
    setEntry("burger");
    setFailed(false);
  }, [recipeId, selection, draft, fresh]);

  useEffect(() => {
    if (!active) { setOpened(false); setEntry("burger"); return; }
    if (failed) { setEntry("text"); return; }
    if (ready) {
      setOpened(tab === "burger" && !preview);
      if (tab !== "burger" || preview) setEntry((current) => current === "burger" ? "text" : current);
    }
  }, [active, ready, failed, tab, preview]);

  useEffect(() => {
    if (!active || entry !== "text") return;
    const timer = setTimeout(() => setEntry("tools"), reducedMotion ? 0 : 380);
    return () => clearTimeout(timer);
  }, [active, entry, reducedMotion]);

  useEffect(() => {
    if (tab === "burger" || !showTools || !window.matchMedia("(max-width: 760px)").matches) return;
    // No celular, o início do painel precisa ficar abaixo da prévia fixa.
    const frame = requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "start", behavior: reducedMotion ? "instant" : "smooth" }));
    return () => cancelAnimationFrame(frame);
  }, [tab, showTools, reducedMotion]);

  useEffect(() => { if (selection > 0 && showText) heading.current?.focus({ preventScroll: true }); }, [selection, showText]);

  return <div className="workshop-inner" data-entry={entry} data-recipe={recipeId}>
      <motion.div className="workshop-heading" initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: showText ? 1 : 0, y: reducedMotion || showText ? 0 : 14 }}
        transition={{ duration: reducedMotion ? 0 : 0.35 }}>
        <p className="eyebrow">OFICINA BRASA</p>
        <h2 ref={heading} tabIndex={-1} id="workshop-title">Sua fome.<br /><em>Sua criação.</em></h2>
        <p className="workshop-recipe-name" role="status">{recipe.name}</p>
      </motion.div>

      <motion.div className="workshop-stage" initial={{ opacity: 0 }} animate={{ opacity: active && (ready || failed) ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.4 }}
        role="img" aria-label={`Hambúrguer 3D ${opened ? "aberto em camadas" : "montado"}, com ${description}${comboExpanded && extras.length ? `, acompanhado de ${extras.map((item) => `${item.quantity} ${item.label.toLowerCase()}`).join(", ")}` : ""}`} aria-busy={!ready && !failed}>
        {(!ready || failed) && <img className="workshop-poster" src={recipe.poster} alt="" width="980" height="590" loading="lazy" />}
        {near && !failed && <SceneBoundary onError={onError}>
          <WorkshopScene recipeId={recipeId} selection={selection} active={active} intro={entry === "burger"} opened={opened} quantities={quantities} reducedMotion={reducedMotion} onReady={onReady} onError={onError} onOpenComplete={onOpenComplete} combo={combo} comboExpanded={comboExpanded} onComboReady={onComboReady} />
        </SceneBoundary>}
        {!ready && !failed && <span className="workshop-loading" role="status">Preparando suas camadas…</span>}
        {failed && <p className="workshop-fallback">Não foi possível abrir a visualização 3D. Recarregue a página para tentar novamente.</p>}
        {comboExpanded && extras.length > 0 && !comboReady && <span className="workshop-loading" role="status">Preparando seus acompanhamentos…</span>}
        {comboExpanded && extras.length > 0 && <ul className="workshop-combo-badges" aria-label="Itens do combo">
          {extras.map((item) => <li key={item.id}>{item.label}{item.quantity === 2 ? item.id === "soda" ? " · 2 unidades" : " · 2 porções" : ""}</li>)}
        </ul>}
        <span className="workshop-view-label" aria-hidden="true">{comboExpanded ? "SEU COMBO, DO SEU JEITO" : opened ? "CADA CAMADA, DO SEU JEITO" : "SUA COMBINAÇÃO"}</span>
      </motion.div>

      <motion.div className="workshop-controls" initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: showTools ? 1 : 0, y: reducedMotion || showTools ? 0 : 14 }}
        transition={{ duration: reducedMotion ? 0 : 0.4 }} inert={!showTools} aria-hidden={!showTools}>
        <div className="workshop-toolbox" aria-labelledby="toolbox-title">
          <h3 id="toolbox-title">CAIXA DE EDIÇÃO</h3>
          <div className="combo-tabs" role="tablist" aria-label="Personalizar sua combinação">
            {tabs.map((item, index) => <button key={item.id} type="button" id={`combo-tab-${item.id}`} role="tab"
              aria-selected={tab === item.id} aria-controls="combo-panel" tabIndex={tab === item.id ? 0 : -1}
              onClick={() => chooseTab(item.id)} onKeyDown={(event) => {
                const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
                if (next === null) return;
                event.preventDefault(); chooseTab(tabs[next].id); document.getElementById(`combo-tab-${tabs[next].id}`)?.focus();
              }}>{item.name}</button>)}
          </div>
          <motion.div ref={panel} key={tab} id="combo-panel" role="tabpanel" aria-labelledby={`combo-tab-${tab}`}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .25 }}>
          {tab === "burger" ? <>
          <p className="workshop-toolbox-hint">Cada escolha, uma camada da sua criação.</p>
          <div className="workshop-tools">
            {workshopIngredients.map((ingredient) => <article key={ingredient.id} className="workshop-tool"
              data-ingredient={ingredient.id} data-extra={quantities[ingredient.id] > 1} data-absent={quantities[ingredient.id] === 0}
              aria-labelledby={`${ingredient.id}-tool-title`}>
              <div className="workshop-tool-image">
                <motion.img src={`/media/workshop/${ingredient.image}`} alt="" width={ingredient.width} height={ingredient.height} loading="lazy"
                  animate={{ opacity: quantities[ingredient.id] === 0 ? 0.3 : 1, y: reducedMotion ? 0 : quantities[ingredient.id] > 1 ? -4 : 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.25 }} />
              </div>
              <h4 id={`${ingredient.id}-tool-title`}>{ingredient.name}</h4>
              <div className="workshop-stepper" role="group" aria-label={`Quantidade de porções de ${ingredient.name.toLowerCase()}`}>
                <button type="button" aria-label={`Retirar porção de ${ingredient.name.toLowerCase()}`}
                  disabled={quantities[ingredient.id] <= ingredient.min || !ready || failed || !showTools} onClick={() => changeQuantity(ingredient.id, -1)}>−</button>
                <output aria-label={`Porções de ${ingredient.name.toLowerCase()}`} aria-live="polite" aria-atomic="true">{quantities[ingredient.id]}</output>
                <button type="button" aria-label={`Adicionar porção de ${ingredient.name.toLowerCase()}`}
                  disabled={quantities[ingredient.id] >= ingredient.max || !ready || failed || !showTools} onClick={() => changeQuantity(ingredient.id, 1)}>+</button>
              </div>
              <p className="workshop-tool-unit">{quantities[ingredient.id] === 1 ? "porção" : "porções"}</p>
            </article>)}
          </div>
          </> : <ComboControls tab={tab} combo={combo} dispatch={dispatchCombo} />}
          </motion.div>
        </div>
        <p className="workshop-summary" role="status">{tab === "burger" && !preview ? summary : extras.length ? extras.map((item) => `${item.label}: ${item.quantity} ${item.id === "soda" ? item.quantity === 1 ? "unidade" : "unidades" : item.quantity === 1 ? "porção" : "porções"}`).join(". ") : "Seu hambúrguer também pode brilhar sozinho."}</p>
        <div className="workshop-bag-actions">
          <button type="button" className="button button-primary" disabled={!ready || failed || !showTools || !decisions.complete}
            onClick={() => onSave({ recipeId, quantities, combo })}>{editing ? "Salvar alterações" : "Adicionar à sacola"}</button>
          {tab === "burger" && <button type="button" className="button workshop-preview" disabled={!ready || failed || !showTools || !decisions.complete || (extras.length > 0 && !comboReady)}
            aria-pressed={preview} onClick={() => { setPreview(true); setOpened(false); }}>Ver minha combinação</button>}
          {editing && <button type="button" className="text-link" onClick={onCancel}>Cancelar edição</button>}
        </div>
        <p className="workshop-note">{!decisions.complete ? `Falta definir ${!decisions.sides && !decisions.drink ? "acompanhamentos e bebida" : !decisions.sides ? "acompanhamentos" : "bebida"}. Você também pode marcar “Não quero”.` : preview ? "Sua combinação completa. Volte às abas para continuar editando." : "Tudo escolhido. Adicione sua combinação à sacola."}</p>
      </motion.div>
  </div>;
}
