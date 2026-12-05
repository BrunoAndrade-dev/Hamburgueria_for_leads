"use client";

import { useEffect, useRef, useState } from "react";
import { motion, type MotionStyle, type Variants, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { BurgerSequence } from "./burger-sequence";
import { FrangoReveal } from "./frango-reveal";
import { BurgerWorkshop } from "./burger-workshop";
import { chapters, products } from "@/lib/content";
import { sampleTimeline } from "@/lib/timeline";

function BrasaMark({ className = "" }: { className?: string }) {
  return <svg className={className} width="28" height="28" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 2v36M2 20h36M7.3 7.3l25.4 25.4M7.3 32.7 32.7 7.3" fill="none" stroke="currentColor" strokeWidth="3.5" />
  </svg>;
}

function Menu() {
  return <div className="menu-grid">
    {products.map((product) => <article className="menu-item" key={product.id}>
      <div className="menu-image"><img src={product.image} alt={product.alt} width="980" height="590" loading="lazy" /></div>
      <p className="product-category">{product.category}</p>
      <h3>{product.name}</h3>
      <ul className="product-facts">{product.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      <details className="ingredients">
        <summary>Todos os ingredientes<span aria-hidden="true" className="plus" /></summary>
        <p>{product.ingredients}</p>
      </details>
    </article>)}
  </div>;
}

export function LandingExperience() {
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
      <motion.a className="header-cta" href="#cardapio" whileHover={reducedMotion ? {} : { y: -2 }} whileTap={{ scale: 0.98 }}>Escolha o seu</motion.a>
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
          <motion.a variants={heroEntrance} custom={0.65} className="button button-primary" href="#cardapio" whileHover={reducedMotion ? {} : { y: -3 }} whileTap={{ scale: 0.98 }}>Explore o cardápio</motion.a>
        </div>
        <motion.div variants={heroEntrance} custom={0.8} className="scroll-hint"><span className="scroll-line" /> ROLE PARA DESCOBRIR CADA CAMADA</motion.div>
        <motion.p variants={heroEntrance} custom={0.8} className="hero-side-note">O sabor entra em cena.</motion.p>
      </motion.section>

      <FrangoReveal reducedMotion={reducedMotion} />

      <BurgerWorkshop reducedMotion={reducedMotion} />

      <section className="scene scene-menu" id="cardapio" aria-labelledby="menu-title">
        <div className="menu-inner">
          <div className="menu-heading"><div><p className="eyebrow">NO CARDÁPIO</p><h2 id="menu-title">Seu próximo<br /><em>favorito.</em></h2></div><p>Do empanado à carne bovina.<br />Escolha a combinação que abre seu apetite.</p></div>
          <Menu />
        </div>
      </section>

      <section className="scene scene-brand" id="a-brasa" aria-labelledby="brand-title">
        <div className="scene-inner">
          <p className="eyebrow">ISSO É BRASA BURGER</p>
          <h2 id="brand-title">O encontro<br />que dá<br /><em>vontade.</em></h2>
          <p className="lead">Pão, recheio e textura. Quando cada camada encontra seu lugar, sobra uma vontade: dar a primeira mordida.</p>
          <ul className="editorial-facts"><li>Frango empanado com bacon</li><li>Bovino com cheddar, sem bacon</li></ul>
          <a className="text-link" href="#cardapio">Explore o cardápio</a>
        </div>
      </section>

      <section className="scene scene-final" id="experimente" aria-labelledby="final-title">
        <h2 id="final-title" className="final-backdrop">DEU<br /><span>FOME?</span></h2>
        <div className="final-copy"><p>A gente entende.<br />Sua próxima mordida tem tudo para ser Brasa.</p><motion.a className="button button-light" href="#cardapio" whileHover={reducedMotion ? {} : { y: -3 }} whileTap={{ scale: 0.98 }}>Encontre seu favorito</motion.a></div>
        <footer className="final-footer"><span>BRASA BURGER</span><span>Feito pra abrir o apetite.</span></footer>
      </section>
    </main>
    <motion.div className="reading-progress" style={{ scaleX: progress }} aria-hidden="true" />
  </>;
}
