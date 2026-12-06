"use client";

// Adaptado de Skiper UI — Skiper 49 / Carousel_003, por @gurvinder-singh02.
// Crédito e referência de uso: docs/skills-utilizadas.md e README.md da raiz.
import { useState } from "react";
import { motion } from "motion/react";
import { A11y, EffectCoverflow, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { prepareWorkshopRecipe } from "./burger-workshop";
import { products } from "@/lib/content";
import type { WorkshopRecipeId } from "@/lib/workshop-recipes";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";

const initialSlide = 1;

export function MenuCarousel({ reducedMotion, onSelect }: { reducedMotion: boolean; onSelect: (id: WorkshopRecipeId) => void }) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [index, setIndex] = useState(initialSlide);
  return <motion.section className="scene scene-menu" id="cardapio" aria-labelledby="menu-title"
    initial={{ opacity: 0, y: reducedMotion ? 0 : 22 }} whileInView={{ opacity: 1, y: 0 }}
    onViewportEnter={() => {
      if (!swiper || swiper.destroyed) return;
      swiper.update();
      swiper.slideTo(initialSlide, 0);
    }}
    viewport={{ amount: 0.15 }} transition={{ duration: reducedMotion ? 0 : 0.6 }}>
    <div className="menu-inner">
      <div className="menu-heading"><div><p className="eyebrow">NO CARDÁPIO</p><h2 id="menu-title">Seu próximo<br /><em>favorito.</em></h2></div>
        <p>Escolha o que desperta sua fome.<br />Leve para a oficina e monte do seu jeito.</p></div>
      <div className="menu-carousel" role="region" aria-roledescription="carrossel" aria-label="Hambúrgueres do cardápio">
        <Swiper modules={[EffectCoverflow, A11y, Keyboard, Pagination]} effect={reducedMotion ? "slide" : "coverflow"}
          initialSlide={initialSlide} slidesPerView="auto" centeredSlides grabCursor rewind speed={reducedMotion ? 0 : 550}
          coverflowEffect={{ rotate: 40, stretch: 0, depth: 100, modifier: 1, slideShadows: false }}
          pagination={{ clickable: true }} keyboard={{ enabled: true, onlyInViewport: true }}
          a11y={{ containerMessage: "Escolha seu hambúrguer", paginationBulletMessage: "Ver receita {{index}}", slideLabelMessage: "Receita {{index}} de {{slidesLength}}" }}
          onSwiper={setSwiper} onSlideChange={(instance) => setIndex(instance.activeIndex)}>
          {products.map((product, position) => <SwiperSlide key={product.id}>
            <article className="menu-item" inert={position !== index} aria-hidden={position !== index}>
              <div className="menu-image"><img src={product.image} alt={product.alt} width="980" height="590" loading="lazy" /></div>
              <p className="product-category">{product.category}</p><h3>{product.name}</h3>
              <ul className="product-facts">{product.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
              <details className="ingredients"><summary>Todos os ingredientes<span aria-hidden="true" className="plus" /></summary><p>{product.ingredients}</p></details>
              <button type="button" className="button button-primary menu-select" onPointerEnter={() => prepareWorkshopRecipe(product.id)} onFocus={() => prepareWorkshopRecipe(product.id)} onClick={() => onSelect(product.id)}>Adicionar à caixa de edição</button>
            </article>
          </SwiperSlide>)}
        </Swiper>
        <div className="menu-navigation">
          <button type="button" aria-label="Hambúrguer anterior" onClick={() => swiper?.slidePrev()} disabled={!swiper}>‹</button>
          <p role="status" aria-live="polite">{products[index].name}</p>
          <button type="button" aria-label="Próximo hambúrguer" onClick={() => swiper?.slideNext()} disabled={!swiper}>›</button>
        </div>
      </div>
    </div>
  </motion.section>;
}
