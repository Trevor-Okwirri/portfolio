import { useEffect, useRef } from 'react';
import { computeWildlifeSceneState } from '../utils/wildlifeChoreography';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

const IMAGE_ASPECT = 16 / 9;

/**
 * Computes the exact grassy foreground ridge Y coordinate inside the rendered
 * `object-cover object-[60%_center]` savanna dawn photograph, keeping animals
 * grounded right along the sunlit plateau crest across desktop, tablet, and mobile.
 */
function computePhotoMetrics(width: number, height: number) {
  const containerAspect = width / Math.max(height, 1);
  let renderedH = height;
  let offsetY = 0;

  if (containerAspect >= IMAGE_ASPECT) {
    renderedH = width / IMAGE_ASPECT;
    offsetY = (height - renderedH) * 0.5;
  }

  // Sunlit grassy midground ridge just in front of the distant elephants (~47.2% of source photo)
  const ridgeBaseY = offsetY + renderedH * 0.472;
  const photoScale = renderedH / 900;

  return { ridgeBaseY, photoScale };
}

function ridgeYAt(x: number, ridgeBaseY: number, width: number): number {
  const normX = x / Math.max(width, 1);
  // Subtle natural terrain undulation across the plateau crest
  return ridgeBaseY + Math.sin(normX * Math.PI * 2.4 + 0.6) * 3.5;
}

function drawForegroundGrassTuft(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  groundY: number,
  span: number,
  scale: number
) {
  // Subtle dark grass silhouettes crossing the lowest pixel of hooves/paws so animals stand IN the grass
  ctx.save();
  ctx.fillStyle = 'rgba(13, 10, 8, 0.92)';
  ctx.beginPath();
  const half = span * scale;
  ctx.moveTo(centerX - half, groundY + 3.5);
  const blades = 7;
  for (let i = 0; i <= blades; i += 1) {
    const bx = centerX - half + (i / blades) * half * 2;
    const bh = (2.2 + ((i * 7) % 4) * 1.1) * scale;
    ctx.lineTo(bx - 1.4 * scale, groundY + 1.5);
    ctx.lineTo(bx + (i % 2 === 0 ? 1.2 : -0.9) * scale, groundY - bh);
    ctx.lineTo(bx + 1.8 * scale, groundY + 1.8);
  }
  ctx.lineTo(centerX + half, groundY + 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRealisticGazelle(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  jumpHeight: number,
  stride: number,
  scale: number
) {
  const s = scale * 0.94;
  const bodyY = groundY - 22 * s - jumpHeight;
  const leapAngle = -Math.sin(stride) * 0.2;

  ctx.save();
  ctx.translate(x, bodyY);
  ctx.rotate(leapAngle);
  ctx.scale(s, s);

  // Match the deep charcoal-espresso black-point of the distant savanna elephants
  ctx.fillStyle = 'rgba(14, 11, 8, 0.96)';

  const foreSwing = Math.sin(stride + 0.45) * 0.82;
  const hindSwing = -Math.sin(stride) * 0.88;

  const drawLimb = (hx: number, hy: number, upperAngle: number, lowerBend: number) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(upperAngle);
    ctx.beginPath();
    ctx.moveTo(-1.8, 0);
    ctx.quadraticCurveTo(1.7, 4.5, 0.8, 10.5);
    ctx.quadraticCurveTo(0.9 + lowerBend * 3.2, 16.5, 0.35 + lowerBend * 4, 22);
    ctx.lineTo(-0.8 + lowerBend * 4, 22);
    ctx.quadraticCurveTo(-0.4 + lowerBend * 1.8, 16, -1.1, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawLimb(-13.5, 2.5, hindSwing - 0.1, 0.38);
  drawLimb(-11, 2.5, hindSwing + 0.16, 0.22);
  drawLimb(10.5, 2, foreSwing + 0.2, -0.4);
  drawLimb(12.8, 2, foreSwing - 0.08, -0.22);

  // Lean Thomson's gazelle torso & tucked waist
  ctx.beginPath();
  ctx.moveTo(-16.5, -2.5);
  ctx.bezierCurveTo(-13, -7.2, -4, -6, 5.5, -6);
  ctx.bezierCurveTo(11.5, -6, 15, -3.5, 15, 0.8);
  ctx.bezierCurveTo(14, 4.2, 8.5, 4.2, 1.5, 3.4);
  ctx.bezierCurveTo(-5.5, 2.8, -11.5, 4.8, -15.5, 2.2);
  ctx.closePath();
  ctx.fill();

  // Tail
  ctx.strokeStyle = 'rgba(14, 11, 8, 0.94)';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -2.2);
  ctx.quadraticCurveTo(-20.5, -4 - Math.sin(stride) * 2, -19.5, 2);
  ctx.stroke();

  // Slender neck, angular snout, ear & swept S-curve horns
  ctx.beginPath();
  ctx.moveTo(9, -4.5);
  ctx.bezierCurveTo(12.5, -10.5, 15.8, -17.5, 18.2, -21.5);
  ctx.lineTo(25.5, -20.2);
  ctx.quadraticCurveTo(24.2, -17, 20, -16.5);
  ctx.bezierCurveTo(17.5, -11.2, 15.5, -4, 13.2, 1.8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(14, 11, 8, 0.96)';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(18.2, -21.5);
  ctx.bezierCurveTo(15.5, -27.5, 12.2, -31, 9.6, -32.2);
  ctx.moveTo(19.6, -21);
  ctx.bezierCurveTo(17.5, -26.8, 15, -30, 12.5, -31.5);
  ctx.stroke();

  // Delicate warm sunlight rim along spine
  ctx.strokeStyle = 'rgba(235, 186, 126, 0.34)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(-14.5, -3.5);
  ctx.bezierCurveTo(-8, -7, 3, -6.2, 10.5, -5);
  ctx.bezierCurveTo(14, -11, 16.5, -17.5, 18.2, -21.5);
  ctx.stroke();

  ctx.restore();

  if (jumpHeight < 4) {
    drawForegroundGrassTuft(ctx, x, groundY, 20, s);
  }
}

function drawRealisticLion(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  stride: number,
  headTurn: number,
  headTilt: number,
  scale: number,
  now: number
) {
  // Naturalistic proportion slightly in the foreground relative to distant elephants
  const s = scale * 1.06;
  const bodyY = groundY - 22.5 * s;
  const isWalking = stride !== 0;
  const stepBounce = isWalking ? Math.abs(Math.sin(stride)) * 0.85 : 0;

  ctx.save();
  ctx.translate(x, bodyY - stepBounce * s);
  ctx.scale(s, s);

  // Solid photographic charcoal-umber silhouette matching real ridge wildlife
  ctx.fillStyle = 'rgba(14, 11, 8, 0.97)';

  // Low sweeping lion tail with tufted black tip
  const tailSway = Math.sin(now * 0.0022) * 1.8;
  ctx.strokeStyle = 'rgba(14, 11, 8, 0.96)';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-25.5, -2.8);
  ctx.bezierCurveTo(-33, 8.5, -40, 10.5 + tailSway * 0.4, -45.5, 1.5 + tailSway);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-46.2, 0.8 + tailSway, 3.3, 1.6, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Anatomical feline legs: deep muscular thighs, hocks, heavy forelegs, grounded paws
  const drawFelineLeg = (
    hx: number,
    hy: number,
    phase: number,
    isHind: boolean
  ) => {
    const swing = isWalking ? Math.sin(stride + phase) * 0.26 : 0;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(swing);
    ctx.beginPath();
    if (isHind) {
      ctx.moveTo(-4.5, -1);
      ctx.quadraticCurveTo(3.4, 0, 2.8, 8.2);
      ctx.quadraticCurveTo(0.2, 14.5, 1.6, 20.8);
      ctx.quadraticCurveTo(3.2, 22, 2.5, 23);
      ctx.lineTo(-1.3, 23);
      ctx.quadraticCurveTo(-2.4, 15.5, -1.6, 10.5);
      ctx.quadraticCurveTo(-5, 5, -4.5, -1);
    } else {
      ctx.moveTo(-3.6, -1);
      ctx.quadraticCurveTo(3.6, 0, 2.9, 8.5);
      ctx.lineTo(2.1, 19.8);
      ctx.quadraticCurveTo(3.8, 21.6, 3.1, 23);
      ctx.lineTo(-1.8, 23);
      ctx.quadraticCurveTo(-2.4, 14.5, -3.4, 7.5);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawFelineLeg(-18.5, 2, Math.PI * 0.9, true);
  drawFelineLeg(11.5, 2, 0.1, false);
  drawFelineLeg(-15.2, 2, 0, true);
  drawFelineLeg(15.6, 2, Math.PI, false);

  // Realistic lion torso with draping deep-chest mane silhouette
  ctx.beginPath();
  ctx.moveTo(-26, -4.5);
  ctx.bezierCurveTo(-21, -9.2, -11.5, -8.2, -2, -7.2);
  ctx.bezierCurveTo(6.5, -6.5, 12.5, -12, 20, -11.2);
  ctx.bezierCurveTo(24.5, -6.5, 23.8, 4.5, 19, 9.8); // heavy mane apron down front chest
  ctx.bezierCurveTo(15, 11.5, 10.5, 8.2, 6.5, 6.2);
  ctx.bezierCurveTo(1, 4.8, -4.5, 4.2, -9.5, 4.4);
  ctx.bezierCurveTo(-16, 4.5, -21.5, 7.2, -25, 2.5);
  ctx.closePath();
  ctx.fill();

  // Organic, sculpted male lion mane & 3/4 regal head
  ctx.save();
  const hx = 20.5 - headTurn * 1.4;
  const hy = -8.8;
  ctx.translate(hx, hy);
  ctx.rotate(headTilt);

  // Sculpted shaggy mane crown + cheek tufts + chest drape (asymmetric, organic edges)
  const mw = 11.8 + headTurn * 2.1;
  const mh = 13.4 + headTurn * 0.9;
  ctx.beginPath();
  ctx.moveTo(-1.2, -mh);
  ctx.lineTo(mw * 0.25, -mh * 0.95);
  ctx.lineTo(mw * 0.56, -mh * 0.82);
  ctx.lineTo(mw * 0.85, -mh * 0.48);
  ctx.lineTo(mw * 1.0, -mh * 0.14);
  ctx.lineTo(mw * 0.92, mh * 0.22);
  ctx.lineTo(mw * 0.72, mh * 0.58);
  ctx.lineTo(mw * 0.45, mh * 0.94);
  ctx.lineTo(mw * 0.1, mh * 1.15); // pointed chest beard tuft
  ctx.lineTo(-mw * 0.34, mh * 0.98);
  ctx.lineTo(-mw * 0.72, mh * 0.68);
  ctx.lineTo(-mw * 0.98, mh * 0.24);
  ctx.lineTo(-mw * 1.06, -mh * 0.2);
  ctx.lineTo(-mw * 0.86, -mh * 0.64);
  ctx.lineTo(-mw * 0.52, -mh * 0.94);
  ctx.closePath();
  ctx.fill();

  // Crisp feline ears set organically into upper crown
  const earOffsetX = 4.9 + headTurn * 2.4;
  ctx.beginPath();
  ctx.ellipse(-earOffsetX + (1 - headTurn) * 2.2, -mh * 0.72, 2.0, 1.35, -0.4, 0, Math.PI * 2);
  ctx.ellipse(earOffsetX * headTurn + (1 - headTurn) * 2.2, -mh * 0.72, 2.0, 1.35, 0.4, 0, Math.PI * 2);
  ctx.fill();

  if (headTurn < 0.44) {
    // Proud squared lion profile muzzle & jaw
    const reach = (1 - headTurn / 0.44) * 9.0;
    ctx.beginPath();
    ctx.moveTo(2, -7.2);
    ctx.lineTo(6.8 + reach, -5.0);
    ctx.quadraticCurveTo(9.0 + reach, -2.0, 8.4 + reach, 1.6);
    ctx.lineTo(5.8 + reach * 0.85, 3.8);
    ctx.quadraticCurveTo(3.0, 4.4, 0.2, 3.8);
    ctx.closePath();
    ctx.fill();
  } else {
    // True telephoto dusk silhouette: natural lion facial structure carved by subtle dawn rim light only (zero cartoon eyes!)
    const gaze = (headTurn - 0.44) / 0.56;

    // Subtle sunlit ridge along brow & straight feline nose bridge
    ctx.strokeStyle = `rgba(222, 168, 108, ${0.24 * gaze})`;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(-4.2, -2.5);
    ctx.quadraticCurveTo(0, -4.4, 4.2, -2.5);
    ctx.moveTo(-1.2, -1.8);
    ctx.lineTo(-1.0, 1.4);
    ctx.moveTo(1.2, -1.8);
    ctx.lineTo(1.0, 1.4);
    ctx.stroke();

    // Subtle catchlight glint deep under brow ridge
    ctx.fillStyle = `rgba(232, 182, 118, ${0.32 * gaze})`;
    ctx.beginPath();
    ctx.arc(-2.6, -1.6, 0.55, 0, Math.PI * 2);
    ctx.arc(2.6, -1.6, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle warm sunrise rim edge on top mane crest
  ctx.strokeStyle = 'rgba(235, 186, 126, 0.34)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-mw * 0.72, -mh * 0.78);
  ctx.quadraticCurveTo(0, -mh * 1.06, mw * 0.72, -mh * 0.68);
  ctx.stroke();

  ctx.restore();

  // Warm sunlight graze along lion spine
  ctx.strokeStyle = 'rgba(235, 186, 126, 0.3)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-24, -5.2);
  ctx.bezierCurveTo(-14, -9.0, 1, -7.2, 13, -9.8);
  ctx.stroke();

  ctx.restore();

  // Foreground dark grass blades crossing paws so lion stands cleanly behind crest
  drawForegroundGrassTuft(ctx, x, groundY, 28, s);
}

export function HeroWildlifeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let sequenceCompleted = false;
    const startTime = performance.now();
    const dust: DustMote[] = [];
    let lastDustX = -1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 360);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const elapsed = prefersReducedMotion ? 8300 : now - startTime;
      const state = computeWildlifeSceneState(elapsed);
      canvas.dataset.wildlifePhase = state.phase;

      ctx.clearRect(0, 0, width, height);

      const { ridgeBaseY, photoScale } = computePhotoMetrics(width, height);
      const scale = Math.max(0.68, Math.min(1.08, photoScale));

      // Keep horizontal action framed nicely inside the sunlit clearing
      const mapClearingX = (rawX: number) =>
        width < 768 ? rawX * width : (0.14 + rawX * 0.74) * width;

      // Subtle hoof dust motes on takeoff/landing only
      if (state.gazelleVisible && state.gazelleJumpHeight < 4 && dust.length < 4) {
        const gx = mapClearingX(state.gazelleX);
        if (Math.abs(gx - lastDustX) > 48) {
          lastDustX = gx;
          dust.push({
            x: gx - 8 * scale,
            y: ridgeYAt(gx, ridgeBaseY, width) - 1,
            vx: -0.32,
            vy: -0.18,
            radius: 1.4,
            alpha: 0.22,
          });
        }
      }

      for (let i = dust.length - 1; i >= 0; i -= 1) {
        const d = dust[i];
        d.x += d.vx;
        d.y += d.vy;
        d.alpha -= 0.007;
        if (d.alpha <= 0) {
          dust.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(232, 186, 128, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (state.gazelleVisible) {
        const gx = mapClearingX(state.gazelleX);
        const gy = ridgeYAt(gx, ridgeBaseY, width);
        drawRealisticGazelle(
          ctx,
          gx,
          gy,
          state.gazelleJumpHeight * scale * 0.72,
          state.gazelleStride,
          scale
        );
      }

      if (state.lionVisible) {
        const lx = mapClearingX(state.lionX);
        const ly = ridgeYAt(lx, ridgeBaseY, width);
        drawRealisticLion(
          ctx,
          lx,
          ly,
          state.lionStride,
          state.lionHeadTurn,
          state.lionHeadTilt,
          scale,
          now
        );
      }

      if (state.phase === 'horizon-rest' && dust.length === 0) {
        sequenceCompleted = true;
        canvas.dataset.wildlifeCompleted = 'true';
        rafId = 0;
        return;
      }

      if (!prefersReducedMotion && isVisible && !sequenceCompleted) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !prefersReducedMotion && !sequenceCompleted && !rafId) {
          rafId = window.requestAnimationFrame(drawFrame);
        } else if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);

    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-wildlife-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
