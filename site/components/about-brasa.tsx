"use client";

import { motion, type Variants } from "motion/react";
import { restaurant } from "@/lib/content";

export function AboutBrasa({ reducedMotion }: { reducedMotion: boolean }) {
  const reveal: Variants = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 16 },
    visible: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : 0.6, delay: reducedMotion ? 0 : delay, ease: "easeOut" } }),
  };

  return <motion.section className="scene scene-brand" id="a-brasa" aria-labelledby="brand-title"
    initial="hidden" whileInView="visible" viewport={{ amount: 0.18 }}>
    <span className="about-watermark" aria-hidden="true">BRASA.</span>
    <div className="about-layout">
      <div className="about-copy">
        <motion.p className="eyebrow" variants={reveal} custom={0.12}><span className="eyebrow-rule" />SOBRE A BRASA</motion.p>
        <motion.h2 id="brand-title" variants={reveal} custom={0.18}>O sabor tem<br /><em>uma história.</em></motion.h2>
        <motion.div className="about-story" variants={reveal} custom={0.3}>
          <p>Na Brasa Burger, acreditamos que um bom hambúrguer faz parte dos encontros que a gente quer repetir. É essa vontade de reunir pessoas em torno do sabor que dá sentido à nossa marca.</p>
          <p>Nosso compromisso está em cada camada: no cuidado com a montagem, no equilíbrio dos ingredientes e na combinação de sabores e texturas. Da primeira escolha à última mordida, queremos fazer valer a sua vontade de comer bem.</p>
        </motion.div>
        <motion.a className="about-location" variants={reveal} custom={0.45} href={restaurant.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Como chegar à Brasa: abrir localização no Google Maps em uma nova aba">
          <span className="about-location-pin" aria-hidden="true"><svg width="26" height="30" viewBox="0 0 24 28" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 10c0 7-9 15-9 15S3 17 3 10a9 9 0 1 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg></span>
          <span><strong>Venha conhecer a Brasa</strong><span>Como chegar <span aria-hidden="true">↗</span><span className="about-map-label"> · Google Maps</span></span></span>
        </motion.a>
      </div>
      <motion.figure className="about-photo" variants={reveal} custom={0}>
        <div className="about-photo-frame"><img src="/media/about/burger-finalizacao.webp" width="1536" height="1024" loading="lazy" decoding="async" alt="Imagem ilustrativa de mãos finalizando um hambúrguer de frango empanado com bacon, queijo e vegetais sobre uma tábua de madeira" /></div>
        <figcaption><span>CUIDADO EM CADA CAMADA.</span><span className="about-photo-disclosure">Imagem ilustrativa gerada por IA.</span></figcaption>
      </motion.figure>
    </div>
  </motion.section>;
}
