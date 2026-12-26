import { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  phase: number;
  color: string;
  alpha: number;
}

interface ParticleCanvasProps {
  paused: boolean;
}

// Soft romantic rose, ivory jasmine, blush, and antique gold-leaf flakes (no Diwali embers)
const PETAL_COLORS = ['#E8A8A8', '#D98F9A', '#F3D7B3', '#C9A14A', '#FFFBF2', '#E8B8A4'];

function createPetal(width: number, height: number, randomY: boolean): Petal {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -14,
    r: 2.6 + Math.random() * 3.1,
    vx: (Math.random() - 0.5) * 0.36,
    vy: 0.42 + Math.random() * 0.54,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.03,
    phase: Math.random() * Math.PI * 2,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    alpha: 0.32 + Math.random() * 0.34,
  };
}

export function ParticleCanvas({ paused }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let petals: Petal[] = [];
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    petals = Array.from({ length: 16 }, () => createPetal(width, height, true));

    const tick = () => {
      if (!reducedMotion && !document.hidden && !pausedRef.current && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < petals.length; i += 1) {
          const p = petals[i];
          p.x += p.vx + Math.sin(p.y * 0.016 + p.phase) * 0.32;
          p.y += p.vy;
          p.rot += p.vrot;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          // Soft teardrop rose petal silhouette
          ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (p.y > height + 14 || p.x < -14 || p.x > width + 14) {
            petals[i] = createPetal(width, height, false);
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize);
    const ro =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(resize)
        : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ro?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="fx-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
}
