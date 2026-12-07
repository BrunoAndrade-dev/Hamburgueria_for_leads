"use client";

import { useEffect, useRef, useState } from "react";
import { motion, type MotionStyle, type Variants, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { BurgerSequence } from "./burger-sequence";
import { FrangoReveal } from "./frango-reveal";
import { BurgerWorkshop, prepareWorkshopRecipe } from "./burger-workshop";
import { AboutBrasa } from "./about-brasa";
import { OrderBag } from "./order-bag";
import { copyDraft, saveBagItem, type BagItem, type BurgerDraft } from "@/lib/order";
import { chapters, restaurant } from "@/lib/content";
import { MenuCarousel } from "./menu-carousel";
import type { WorkshopRecipeId } from "@/lib/workshop-recipes";
import { sampleTimeline } from "@/lib/timeline";

function BrasaMark({ className = "" }: { className?: string }) {
  return <svg className={className} width="28" height="28" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 2v36M2 20h36M7.3 7.3l25.4 25.4M7.3 32.7 32.7 7.3" fill="none" stroke="currentColor" strokeWidth="3.5" />
  </svg>;
}

export function LandingExperience() {
  const [selection, setSelection] = useState<{ id: WorkshopRecipeId; version: number; draft: BurgerDraft | null; fresh: boolean }>({ id: "frango-crocante", version: 0, draft: null, fresh: false });
  const [bag, setBag] = useState<BagItem[]>([]);
  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const [bagOpen, setBagOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bagNotice, setBagNotice] = useState("");
  const root = useRef<HTMLElement>(null);
  const anchors = useRef<number[]>([]);
  const [activeChapter, setActiveChapter] = useState(0);
  const [dark, setDark] = useState(false);
  const [measurement, setMeasurement] = useState(0);
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  const progress = useMotionValue(0);
  const frame = useMotionValue(0);

  useEffect(() => {
    const measure = () => {
      anchors.current = chapters.map(({ id }) => {
        const section = document.getElementById(id);
        return section ? section.getBoundingClientRect().top + window.scrollY : 0;
      });
      setMeasurement((value) => value + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (root.current) observer.observe(root.current);
    window.addEventListener("resize", measure);
    void document.fonts.ready.then(measure);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  useEffect(() => {
    const state = sampleTimeline(window.scrollY, anchors.current);
    progress.set(state.progress);
    frame.set(state.frame);
    setActiveChapter(state.chapter);
    setDark(window.scrollY >= (anchors.current.at(-1) ?? Infinity) - 70);
  }, [measurement, progress, frame]);

  useMotionValueEvent(scrollY, "change", (y) => {
    const state = sampleTimeline(y, anchors.current);
    progress.set(state.progress);
    frame.set(state.frame);
    setActiveChapter((current) => current === state.chapter ? current : state.chapter);
    const nextDark = y >= (anchors.current.at(-1) ?? Infinity) - 70;
    setDark((current) => current === nextDark ? current : nextDark);
  });

  const brandProgress = chapters.findIndex(({ id }) => id === "a-brasa") / (chapters.length - 1);
  const artLeft = useTransform(progress, [0, brandProgress, 0.9, 1], ["44%", "44%", "25%", "25%"]);
  const artOpacity = useTransform(progress, [0, brandProgress - 0.001, brandProgress, 1], [0, 0, 1, 1]);
  const orbitRotate = useTransform(progress, [0, 1], [-18, 64]);
  const orbitOpacity = useTransform(progress, [0, brandProgress - 0.001, brandProgress, 1], [0, 0, 0.45, 0]);
  const ending = useTransform(progress, [brandProgress, 1], [0, 1]);
  const heroEntrance: Variants = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 12, transition: { duration: 0.15 } },
    visible: (delay: number) => ({
      opacity: 1, y: 0,
      transition: { duration: reducedMotion ? 0 : 0.5, delay: reducedMotion ? 0 : delay, ease: "easeOut" },
    }),
  };

  return <>
    <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
    <header className="site-header" data-dark={dark}>
      <a className="wordmark" href="#inicio" aria-label="Brasa Burger, início">
        <span className="brand-name">brasa<span className="brand-symbol"><BrasaMark /></span></span>
        <span className="brand-descriptor">BURGER</span>
      </a>
      <nav aria-label="Navegação principal">
        <a href="#frango">O sabor</a>
        <a href="#cardapio">Cardápio</a>
        <a href="#a-brasa" className="nav-about">A Brasa</a>
      </nav>
      <div className="header-actions">
        <button type="button" className="header-bag" aria-label={`Abrir sacola, ${bagCount} combinações`} aria-haspopup="dialog" onClick={() => setBagOpen(true)}>
          <svg width="23" height="25" viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 8h16l1 15H3L4 8Z" /><path d="M8 9V6a4 4 0 0 1 8 0v3" />
          </svg>
          <span aria-hidden="true">{bagCount}</span>
        </button>
        <motion.a className="header-cta" href="#cardapio" whileHover={reducedMotion ? {} : { y: -2 }} whileTap={{ scale: 0.98 }}>Escolha o seu</motion.a>
      </div>
    </header>

    <main ref={root} id="conteudo" tabIndex={-1} className="experience" data-chapter={chapters[activeChapter].id}>
      <div className="cinematic-layer" aria-hidden="true">
        <motion.div className="graphic-orbit" style={{ rotate: reducedMotion ? 0 : orbitRotate, opacity: orbitOpacity }}>
          <svg viewBox="0 0 600 600"><circle cx="300" cy="300" r="280" /><path d="M300 7v26M300 567v26M7 300h26M567 300h26" /></svg>
          <BrasaMark className="orbit-spark" />
        </motion.div>
        <motion.div className="burger-visual" style={{ left: artLeft, opacity: artOpacity, "--ending": ending } as MotionStyle}>
          <BurgerSequence frame={frame} reducedMotion={reducedMotion} />
        </motion.div>
      </div>

      <motion.section className="scene scene-hero" id="inicio" aria-labelledby="hero-title"
        initial="hidden" whileInView="visible" viewport={{ amount: 0.55 }}>
        <div className="hero-cutout"><motion.img variants={heroEntrance} custom={0.8} src="/media/hero-burger-front-cutout.png" width="1672" height="941" fetchPriority="high" alt="Hambúrguer Brasa Burger de frente, com frango empanado, bacon, cheddar e vegetais" /></div>
        <h1 id="hero-title" className="hero-backdrop"><motion.span variants={heroEntrance} custom={0} className="hero-intro">HOJE PEDE</motion.span><motion.span variants={heroEntrance} custom={0.15} className="hero-brasa">BRASA.</motion.span></h1>
        <div className="hero-copy">
          <motion.p variants={heroEntrance} custom={0.5}>Seu próximo desejo começa na primeira mordida.</motion.p>
          <div className="hero-actions">
            <motion.a variants={heroEntrance} custom={0.65} className="button button-primary" href="#cardapio" whileHover={reducedMotion ? {} : { y: -3 }} whileTap={{ scale: 0.98 }}>Explore o cardápio</motion.a>
            <motion.a variants={heroEntrance} custom={0.72} className="button button-location" href={restaurant.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Localização: abrir no Google Maps em uma nova aba" whileHover={reducedMotion ? {} : { y: -3 }} whileTap={{ scale: 0.98 }}>
              <svg width="18" height="22" viewBox="0 0 24 28" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M21 10c0 7-9 15-9 15S3 17 3 10a9 9 0 1 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg>
              Localização
            </motion.a>
          </div>
        </div>
        <motion.div variants={heroEntrance} custom={0.8} className="scroll-hint"><span className="scroll-line" /> ROLE PARA DESCOBRIR CADA CAMADA</motion.div>
        <motion.p variants={heroEntrance} custom={0.8} className="hero-side-note">O sabor entra em cena.</motion.p>
      </motion.section>

      <FrangoReveal reducedMotion={reducedMotion} />

      <BurgerWorkshop reducedMotion={reducedMotion} recipeId={selection.id} selection={selection.version}
        draft={selection.draft} fresh={selection.fresh} editing={editingId !== null}
        onCancel={() => { setEditingId(null); setSelection(current => ({ id: "frango-crocante", version: current.version + 1, draft: null, fresh: true })); }}
        onSave={draft => {
          setBag(current => saveBagItem(current, draft, editingId ?? crypto.randomUUID()));
          setBagNotice(editingId ? "Combinação atualizada na sacola." : "Combinação adicionada à sacola. Uma nova montagem de Frango Crocante está pronta para começar.");
          setEditingId(null);
          setSelection(current => ({ id: "frango-crocante", version: current.version + 1, draft: null, fresh: true }));
        }} />

      <MenuCarousel reducedMotion={reducedMotion} onSelect={(id) => {
        prepareWorkshopRecipe(id);
        setEditingId(null);
        setSelection((current) => ({ id, version: current.version + 1, draft: null, fresh: false }));
        document.getElementById("camadas")?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
      }} />

      <AboutBrasa reducedMotion={reducedMotion} />

      <section className="scene scene-final" id="experimente" aria-labelledby="final-title">
        <h2 id="final-title" className="final-backdrop">DEU<br /><span>FOME?</span></h2>
        <div className="final-copy"><p>A gente entende.<br />Sua próxima mordida tem tudo para ser Brasa.</p><motion.a className="button button-light" href="#cardapio" whileHover={reducedMotion ? {} : { y: -3 }} whileTap={{ scale: 0.98 }}>Encontre seu favorito</motion.a></div>
        <footer className="final-footer"><span>BRASA BURGER</span><span>Feito pra abrir o apetite.</span></footer>
      </section>
    </main>
    <p className="bag-notice" role="status">{bagNotice}{bagNotice && <button type="button" onClick={() => setBagOpen(true)}>Ver sacola</button>}{bagNotice && <button type="button" aria-label="Dispensar aviso" onClick={() => setBagNotice("")}>×</button>}</p>
    <OrderBag open={bagOpen} items={bag} onClose={() => setBagOpen(false)}
      onRemove={id => { setBag(current => current.filter(item => item.id !== id)); if (editingId === id) { setEditingId(null); setSelection(current => ({ id: "frango-crocante", version: current.version + 1, draft: null, fresh: true })); } }}
      onQuantity={(id, delta) => setBag(current => current.map(item => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item))}
      onEdit={item => { setBagOpen(false); setEditingId(item.id); prepareWorkshopRecipe(item.recipeId); setSelection(current => ({ id: item.recipeId, version: current.version + 1, draft: copyDraft(item), fresh: false })); document.getElementById("camadas")?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" }); }} />
    <motion.div className="reading-progress" style={{ scaleX: progress }} aria-hidden="true" />
  </>;
}
