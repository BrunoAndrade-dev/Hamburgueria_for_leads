"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { initialWorkshopQuantities, workshopIngredients, type WorkshopIngredientId } from "@/lib/workshop-ingredients";

const WorkshopScene = dynamic(() => import("./workshop-scene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function BurgerWorkshop({ reducedMotion }: { reducedMotion: boolean }) {
  const section = useRef<HTMLElement>(null);
  const active = useInView(section, { amount: 0.1 });
  const near = useInView(section, { margin: "200px", once: true });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [quantities, setQuantities] = useState({ ...initialWorkshopQuantities });
  const [lastEdited, setLastEdited] = useState<WorkshopIngredientId | null>(null);
  const [opened, setOpened] = useState(false);
  const [entry, setEntry] = useState<"burger" | "text" | "tools">("burger");
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const onOpenComplete = useCallback(() => setEntry((current) => current === "burger" ? "text" : current), []);
  const showText = active && (entry !== "burger" || reducedMotion);
  const showTools = active && (entry === "tools" || reducedMotion);

  const changeQuantity = (id: WorkshopIngredientId, delta: number) => {
    if (!ready || failed || !showTools) return;
    const ingredient = workshopIngredients.find((item) => item.id === id)!;
    setQuantities((current) => ({ ...current,
      [id]: Math.min(ingredient.max, Math.max(ingredient.min, current[id] + delta)),
    }));
    setLastEdited(id);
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
    if (!active) { setOpened(false); setEntry("burger"); return; }
    if (failed) { setEntry("text"); return; }
    if (!ready) return;
    const timer = setTimeout(() => setOpened(true), reducedMotion ? 0 : 180);
    return () => clearTimeout(timer);
  }, [active, ready, reducedMotion, failed]);

  useEffect(() => {
    if (!active || entry !== "text") return;
    const timer = setTimeout(() => setEntry("tools"), reducedMotion ? 0 : 380);
    return () => clearTimeout(timer);
  }, [active, entry, reducedMotion]);

  return <section ref={section} id="camadas" className="scene scene-workshop" aria-labelledby="workshop-title" data-entry={entry}>
    <div className="workshop-inner">
      <motion.div className="workshop-heading" initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: showText ? 1 : 0, y: reducedMotion || showText ? 0 : 14 }}
        transition={{ duration: reducedMotion ? 0 : 0.35 }}>
        <p className="eyebrow">OFICINA BRASA</p>
        <h2 id="workshop-title">Sua fome.<br /><em>Sua criação.</em></h2>
      </motion.div>

      <motion.div className="workshop-stage" initial={{ opacity: 0 }} animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.4 }}
        role="img" aria-label={`Hambúrguer 3D ${opened ? "aberto em camadas" : "montado"}, com ${description}`} aria-busy={!ready && !failed}>
        {(!ready || failed) && <img className="workshop-poster" src="/media/frango-poster.webp" alt="" width="980" height="590" loading="lazy" />}
        {near && !failed && <SceneBoundary onError={onError}>
          <WorkshopScene active={active} intro={entry === "burger"} opened={opened} quantities={quantities} reducedMotion={reducedMotion} onReady={onReady} onOpenComplete={onOpenComplete} />
        </SceneBoundary>}
        {!ready && !failed && <span className="workshop-loading" role="status">Preparando suas camadas…</span>}
        {failed && <p className="workshop-fallback">Não foi possível abrir a visualização 3D. Recarregue a página para tentar novamente.</p>}
        <span className="workshop-view-label" aria-hidden="true">{opened ? "CADA CAMADA, DO SEU JEITO" : "SUA COMBINAÇÃO"}</span>
      </motion.div>

      <motion.div className="workshop-controls" initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: showTools ? 1 : 0, y: reducedMotion || showTools ? 0 : 14 }}
        transition={{ duration: reducedMotion ? 0 : 0.4 }} inert={!showTools} aria-hidden={!showTools}>
        <div className="workshop-toolbox" aria-labelledby="toolbox-title">
          <h3 id="toolbox-title">CAIXA DE EDIÇÃO</h3>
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
        </div>
        <p className="workshop-summary" role="status">{summary}</p>
        <button type="button" className="button button-primary workshop-preview" disabled={!ready || failed || !showTools}
          aria-pressed={!opened} onClick={() => setOpened((value) => !value)}>{opened ? "Ver minha combinação" : "Abrir camadas"}</button>
        <p className="workshop-note">{opened ? "Adicione, retire e descubra sua próxima mordida." : "Tudo no lugar. Abra as camadas para continuar."}</p>
      </motion.div>
    </div>
  </section>;
}
