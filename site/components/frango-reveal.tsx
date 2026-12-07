"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "motion/react";
import { HeroVideo } from "./hero-video";

export function FrangoReveal({ reducedMotion }: { reducedMotion: boolean }) {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: 0.55 });
  const reveal = (delay: number): Variants => ({
    hidden: { opacity: 0, y: reducedMotion ? 0 : 18, transition: { duration: 0.2 } },
    visible: { opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : 0.85, delay: reducedMotion ? 0 : delay } },
  });

  return <motion.section ref={section} className="scene scene-frango" id="frango"
    aria-labelledby="frango-title" initial="hidden" animate={visible ? "visible" : "hidden"}>
    <div className="scene-inner">
      <motion.p className="eyebrow" variants={reveal(0)}><span className="eyebrow-rule" aria-hidden="true" />SEU PRÓXIMO FAVORITO</motion.p>
      <h2 id="frango-title">
        <motion.span className="reveal-line" variants={reveal(0.25)}>Crocância</motion.span>
        <motion.span className="reveal-line" variants={reveal(0.65)}>que chama.</motion.span>
        <motion.em className="reveal-line" variants={reveal(1.05)}>Sabor que fica.</motion.em>
      </h2>
      <motion.p className="lead" variants={reveal(1.35)}>O empanado encontra o bacon e o cheddar em uma combinação que dá vontade de descobrir de perto.</motion.p>
      <motion.ul className="editorial-facts" variants={reveal(1.6)}><li>Crocância por fora</li><li>Sabor em cada camada</li><li>Vontade de repetir</li></motion.ul>
    </div>
    <motion.div className="frango-video" variants={reveal(1.9)}>
      <HeroVideo active={visible} reducedMotion={reducedMotion} />
    </motion.div>
  </motion.section>;
}
