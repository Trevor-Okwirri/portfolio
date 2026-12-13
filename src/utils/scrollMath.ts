export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function computeParallaxOffset(progress: number, rangePx: number): number {
  const clamped = clamp01(progress);
  return Math.round((clamped - 0.5) * rangePx * 100) / 100;
}

export function computeHeroConvergence(
  scrollY: number,
  viewportHeight: number
): number {
  if (viewportHeight <= 0) return 0;
  return clamp01(scrollY / (viewportHeight * 0.75));
}

export function resolveActiveChapter(
  chapterTops: number[],
  viewportAnchorY: number
): number {
  if (chapterTops.length === 0) return 0;

  let activeIndex = 0;
  for (let i = 0; i < chapterTops.length; i += 1) {
    if (chapterTops[i] <= viewportAnchorY) {
      activeIndex = i;
    }
  }
  return activeIndex;
}
