import { chapters } from "./content";

export function sampleTimeline(y: number, anchors: readonly number[]) {
  if (anchors.length !== chapters.length) return { progress: 0, frame: 0, chapter: 0 };
  let segment = 0;
  while (segment < anchors.length - 2 && y >= anchors[segment + 1]) segment++;
  const distance = Math.max(1, anchors[segment + 1] - anchors[segment]);
  const fraction = Math.min(1, Math.max(0, (y - anchors[segment]) / distance));
  // A abertura estática e o vídeo de Frango são independentes da sequência 3D.
  const seconds = segment === 0 ? chapters[1].time : chapters[segment].time + fraction * (chapters[segment + 1].time - chapters[segment].time);
  return {
    progress: (segment + fraction) / (chapters.length - 1),
    frame: Math.min(239, Math.max(0, Math.round(seconds * 24))),
    chapter: Math.min(chapters.length - 1, Math.round(segment + fraction)),
  };
}
