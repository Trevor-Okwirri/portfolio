import { useEffect, useRef } from 'react';

interface VectorFieldCanvasProps {
  convergence: number;
}

interface AtmosphericMote {
  xRatio: number;
  yRatio: number;
  speed: number;
  phase: number;
  accent: boolean;
}

function createMotes(count: number): AtmosphericMote[] {
  const items: AtmosphericMote[] = [];
  for (let i = 0; i < count; i += 1) {
    items.push({
      xRatio: (i * 0.6180339887) % 1,
      // Keep gentle wind motes in the lower-mid atmospheric band, away from the top headline
      yRatio: 0.42 + ((i * 0.3819660113) % 0.48),
      speed: 0.00009 + (i % 4) * 0.000025,
      phase: i * 0.85,
      accent: i % 4 === 0,
    });
  }
  return items;
}

export function VectorFieldCanvas({ convergence }: VectorFieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const convergenceRef = useRef(convergence);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  useEffect(() => {
    convergenceRef.current = convergence;
  }, [convergence]);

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
    let lastTimestamp = performance.now();
    let motes = createMotes(window.innerWidth < 768 ? 5 : 10);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 300);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 5 : 10;
      if (motes.length !== targetCount) {
        motes = createMotes(targetCount);
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(now - lastTimestamp, 48);
      lastTimestamp = now;
      const conv = convergenceRef.current;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i += 1) {
        const p = motes[i];
        if (!prefersReducedMotion) {
          p.xRatio = (p.xRatio + p.speed * dt * 0.55) % 1;
        }

        const x = p.xRatio * width;
        let y =
          p.yRatio * height +
          Math.sin(p.xRatio * Math.PI * 2 + p.phase + now * 0.00028) * 16;

        if (pointerRef.current.active && !prefersReducedMotion) {
          const dx = x - pointerRef.current.x * width;
          const dy = y - pointerRef.current.y * height;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            y += ((140 - dist) / 140) * (dy / dist) * 10;
          }
        }

        const trailLen = 10 + conv * 14;
        ctx.strokeStyle = p.accent
          ? `rgba(224, 138, 60, ${0.14 + conv * 0.12})`
          : `rgba(245, 240, 230, ${0.06 + conv * 0.06})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(Math.max(0, x - trailLen), y);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.fillStyle = p.accent
          ? 'rgba(224, 138, 60, 0.42)'
          : 'rgba(245, 240, 230, 0.22)';
        ctx.beginPath();
        ctx.arc(x, y, p.accent ? 1.3 : 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion && isVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !prefersReducedMotion && !rafId) {
          lastTimestamp = performance.now();
          rafId = window.requestAnimationFrame(drawFrame);
        } else if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: (event.clientX - rect.left) / Math.max(rect.width, 1),
        y: (event.clientY - rect.top) / Math.max(rect.height, 1),
        active: true,
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-vector-canvas"
      aria-hidden="true"
      className="pointer-events-auto absolute inset-0 h-full w-full"
    />
  );
}
