"use client";

import { useEffect, useRef, useState } from "react";
import { type MotionValue, useMotionValueEvent } from "motion/react";

type SequenceManifest = {
  frameCount: number;
  frameMap: number[];
  files: { src: string; width: number; height: number }[];
};

type Props = { frame: MotionValue<number>; reducedMotion: boolean };

export function BurgerSequence({ frame, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestFrame = useRef<(index: number) => void>(() => {});
  const [ready, setReady] = useState(false);

  useMotionValueEvent(frame, "change", (value) => {
    requestFrame.current(reducedMotion ? 0 : Math.round(value));
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const controller = new AbortController();
    const bitmaps = new Map<number, ImageBitmap>();
    const decoding = new Map<number, Promise<ImageBitmap | null>>();
    const blobs = new Map<number, Blob>();
    const fetching = new Map<number, Promise<Blob | null>>();
    let manifest: SequenceManifest | null = null;
    let wanted = reducedMotion ? 0 : Math.round(frame.get());
    let active = true;
    let raf = 0;
    let requestId = 0;
    let shown = false;
    const context = canvas.getContext("2d", { alpha: true });

    async function fetchFile(index: number): Promise<Blob | null> {
      if (blobs.has(index)) return blobs.get(index)!;
      if (fetching.has(index)) return fetching.get(index)!;
      const file = manifest?.files[index];
      if (!file || !active) return null;
      const promise = fetch(file.src, { signal: controller.signal, cache: "force-cache" })
        .then((response) => {
          if (!response.ok) throw new Error(`Falha ao carregar quadro: ${response.status}`);
          return response.blob();
        })
        .then((blob) => { if (active) blobs.set(index, blob); return blob; })
        .catch(() => null)
        .finally(() => fetching.delete(index));
      fetching.set(index, promise);
      return promise;
    }

    async function decode(index: number): Promise<ImageBitmap | null> {
      const cached = bitmaps.get(index);
      if (cached) {
        bitmaps.delete(index);
        bitmaps.set(index, cached);
        return cached;
      }
      if (decoding.has(index)) return decoding.get(index)!;
      const promise = fetchFile(index).then(async (blob) => {
        if (!blob || !active) return null;
        const bitmap = await createImageBitmap(blob);
        if (!active) { bitmap.close(); return null; }
        bitmaps.set(index, bitmap);
        // Um limite explícito evita manter toda a sequência decodificada na memória do celular.
        while (bitmaps.size > 16) {
          const oldest = bitmaps.keys().next().value as number;
          const visible = manifest?.frameMap[Math.max(0, Math.min(manifest.frameCount - 1, wanted))];
          if (oldest === visible) {
            const current = bitmaps.get(oldest)!;
            bitmaps.delete(oldest);
            bitmaps.set(oldest, current);
            continue;
          }
          bitmaps.get(oldest)?.close();
          bitmaps.delete(oldest);
        }
        return bitmap;
      }).catch(() => null).finally(() => decoding.delete(index));
      decoding.set(index, promise);
      return promise;
    }

    async function draw() {
      if (!manifest || !context || !active) return;
      const version = ++requestId;
      const requestedFrame = Math.min(manifest.frameCount - 1, Math.max(0, wanted));
      const index = manifest.frameMap[requestedFrame];
      const bitmap = await decode(index);
      if (!bitmap || !bitmap.width || !active || version !== requestId || requestedFrame !== wanted) return;
      const rect = canvas!.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(rect.width * dpr);
      const height = Math.round(rect.height * dpr);
      if (canvas!.width !== width || canvas!.height !== height) {
        canvas!.width = width;
        canvas!.height = height;
      }
      context.clearRect(0, 0, width, height);
      const fit = Math.min(width / bitmap.width, height / bitmap.height);
      const w = bitmap.width * fit;
      const h = bitmap.height * fit;
      context.drawImage(bitmap, (width - w) / 2, height - h, w, h);
      canvas!.dataset.frame = String(requestedFrame);
      if (!shown) { shown = true; setReady(true); }
      for (const adjacent of [wanted - 2, wanted + 2]) {
        const next = manifest.frameMap[Math.max(0, Math.min(manifest.frameCount - 1, adjacent))];
        if (next !== index) void decode(next);
      }
    }

    const schedule = (index = wanted) => {
      wanted = index;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { void draw(); });
    };
    requestFrame.current = schedule;
    const observer = new ResizeObserver(() => schedule());
    observer.observe(canvas);

    async function load() {
      const response = await fetch("/media/frango-sequence.json", { signal: controller.signal });
      if (!response.ok) throw new Error("Sequência indisponível");
      manifest = await response.json() as SequenceManifest;
      if (!active) return;
      schedule();
      if (reducedMotion) return;
      const priority = [...new Set([0, 43, 73, 110, 139, 180, 235]
        .map((index) => manifest!.frameMap[index]))];
      const queue = [...priority, ...manifest.files.map((_, index) => index)
        .filter((index) => !priority.includes(index))];
      // Baixar os arquivos não os mantém decodificados: blobs são bem menores que bitmaps.
      let cursor = 0;
      const worker = async () => {
        while (active && cursor < queue.length) {
          const index = queue[cursor++];
          await fetchFile(index);
        }
      };
      await Promise.all([worker(), worker(), worker()]);
    }
    void load().catch(() => { /* O pôster permanece visível em caso de falha de rede. */ });

    return () => {
      active = false;
      requestId++;
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(raf);
      for (const bitmap of bitmaps.values()) bitmap.close();
      bitmaps.clear();
      blobs.clear();
      requestFrame.current = () => {};
    };
  }, [frame, reducedMotion]);

  return (
    <div className="sequence" data-ready={ready}>
      {/* Pôster com alfa mantém o produto disponível antes do carregamento e sem JavaScript. */}
      <img className="sequence-poster" src="/media/frango-poster.webp" width="980" height="590"
        alt="Frango Crocante da Brasa Burger, com bacon, cheddar e vegetais sobre a tábua"
        fetchPriority="high" />
      <canvas ref={canvasRef} className="sequence-canvas" role="img"
        aria-label="Frango Crocante abrindo em camadas e se remontando conforme a rolagem" />
    </div>
  );
}
