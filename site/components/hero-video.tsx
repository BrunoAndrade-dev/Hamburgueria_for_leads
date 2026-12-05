"use client";

import { useEffect, useRef } from "react";

export function HeroVideo({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let revealed = false;
    const sync = () => {
      if (active && revealed && !document.hidden && !reducedMotion) {
        void video.play().catch(() => { /* O pôster permanece se o autoplay for bloqueado. */ });
      } else video.pause();
    };
    if (active && !reducedMotion) {
      // Sem src na abertura: o download só começa ao entrar na seção Frango.
      if (!video.getAttribute("src")) {
        video.src = "/media/hero-combo-loop.mp4";
        video.load();
      }
      timer = setTimeout(() => { revealed = true; sync(); }, 1900);
    } else video.pause();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [active, reducedMotion]);

  return <div className="combo-video">
    <video ref={videoRef} muted loop playsInline preload="none"
      poster="/media/hero-combo-poster.webp"
      aria-label="Combo de frango crocante com batatas e refrigerante girando lentamente">
    </video>
  </div>;
}
