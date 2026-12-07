import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface ParticleCanvasHandle {
  burst: (x: number, y: number, color: string, combo?: number) => void;
  celebrate: () => void;
}

type ParticleKind = 'star' | 'spark' | 'confetti' | 'dot';

interface Particle {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  vRot: number;
  gravity: number;
}

interface ShockRing {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

const POOL_SIZE = 220;
const RING_POOL_SIZE = 16;
const RAINBOW_COLORS = ['#FFE01B', '#FF2E93', '#00E5FF', '#22E53E', '#FF7A00', '#B517FF'];

function drawFivePointStar(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const angle = (Math.PI * i) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Zero-GC pooled multi-FX particle overlay (5-point stars, velocity sparks,
 * confetti ribbons, glitter dots, and expanding shockwave rings).
 */
export const ParticleCanvas = React.forwardRef<ParticleCanvasHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poolRef = useRef<Particle[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const cursorRef = useRef(0);
  const ringCursorRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  if (poolRef.current.length === 0) {
    poolRef.current = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      kind: 'dot',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      life: 0,
      maxLife: 0.45,
      color: '#FFE01B',
      rotation: 0,
      vRot: 0,
      gravity: 340,
    }));
  }

  if (ringsRef.current.length === 0) {
    ringsRef.current = Array.from({ length: RING_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 4,
      maxRadius: 36,
      life: 0,
      maxLife: 0.28,
      color: '#FFE01B',
    }));
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tick = (now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafRef.current = null;
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      rafRef.current = null;
      return;
    }

    const rawDt = lastTimeRef.current ? (now - lastTimeRef.current) / 1000 : 0.016;
    const dt = Math.min(rawDt, 0.05);
    lastTimeRef.current = now;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    let anyActive = false;

    // 1. Expanding shockwave rings
    const rings = ringsRef.current;
    for (let i = 0; i < RING_POOL_SIZE; i++) {
      const rg = rings[i];
      if (!rg.active) continue;
      rg.life += dt;
      if (rg.life >= rg.maxLife) {
        rg.active = false;
        continue;
      }
      anyActive = true;
      const p = rg.life / rg.maxLife;
      const eased = 1 - Math.pow(1 - p, 3);
      const r = rg.radius + (rg.maxRadius - rg.radius) * eased;

      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.85);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = Math.max(1.2, 4.2 * (1 - p));
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Multi-shape particles
    const pool = poolRef.current;
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = pool[i];
      if (!p.active) continue;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }

      anyActive = true;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.965;
      p.rotation += p.vRot * dt;

      const t = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, t * 1.25));
      ctx.translate(p.x, p.y);
      ctx.fillStyle = p.color;

      const sz = p.size * (0.35 + 0.65 * t);
      if (p.kind === 'star') {
        ctx.rotate(p.rotation);
        drawFivePointStar(ctx, sz * 1.45);
      } else if (p.kind === 'spark') {
        const angle = Math.atan2(p.vy, p.vx);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.roundRect(-sz * 1.8, -sz * 0.35, sz * 3.2, sz * 0.7, sz * 0.35);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.life * 14));
        ctx.fillRect(-sz, -sz * 0.55, sz * 2, sz * 1.1);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, sz, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (anyActive) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
      lastTimeRef.current = 0;
    }
  };

  const wakeLoop = () => {
    if (rafRef.current === null) {
      lastTimeRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  useImperativeHandle(ref, () => ({
    burst(x: number, y: number, color: string, combo = 1) {
      const pool = poolRef.current;
      const rings = ringsRef.current;

      // Primary shockwave ring
      const ring = rings[ringCursorRef.current];
      ringCursorRef.current = (ringCursorRef.current + 1) % RING_POOL_SIZE;
      ring.active = true;
      ring.x = x;
      ring.y = y;
      ring.radius = 6;
      ring.maxRadius = combo >= 3 ? 48 : 34;
      ring.life = 0;
      ring.maxLife = 0.28;
      ring.color = combo >= 3 ? '#FFE01B' : '#FFFFFF';

      if (combo >= 3) {
        const ring2 = rings[ringCursorRef.current];
        ringCursorRef.current = (ringCursorRef.current + 1) % RING_POOL_SIZE;
        ring2.active = true;
        ring2.x = x;
        ring2.y = y;
        ring2.radius = 10;
        ring2.maxRadius = 60;
        ring2.life = 0;
        ring2.maxLife = 0.36;
        ring2.color = color;
      }

      const count = combo >= 4 ? 26 : combo >= 2 ? 20 : 16;
      const palette =
        combo >= 3
          ? [color, '#FFE01B', '#FFFFFF', '#00E5FF', '#FF2E93']
          : [color, '#FFE01B', '#FFFFFF'];

      for (let i = 0; i < count; i++) {
        const p = pool[cursorRef.current];
        cursorRef.current = (cursorRef.current + 1) % POOL_SIZE;

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
        const speed = 85 + Math.random() * (combo >= 3 ? 195 : 145);
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 45;
        p.size = 3.2 + Math.random() * 3.8;
        p.life = 0;
        p.maxLife = 0.34 + Math.random() * 0.28;
        p.color = palette[i % palette.length];
        p.kind = i % 4 === 0 ? 'star' : i % 4 === 1 ? 'spark' : i % 4 === 2 ? 'confetti' : 'dot';
        p.rotation = Math.random() * Math.PI * 2;
        p.vRot = (Math.random() - 0.5) * 12;
        p.gravity = p.kind === 'spark' ? 140 : 340;
      }

      wakeLoop();
    },

    celebrate() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const pool = poolRef.current;

      for (let i = 0; i < 75; i++) {
        const p = pool[cursorRef.current];
        cursorRef.current = (cursorRef.current + 1) % POOL_SIZE;

        p.active = true;
        p.x = w * (0.1 + Math.random() * 0.8);
        p.y = h * (0.15 + Math.random() * 0.35);
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const speed = 110 + Math.random() * 210;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 40;
        p.size = 4 + Math.random() * 4;
        p.life = 0;
        p.maxLife = 0.7 + Math.random() * 0.55;
        p.color = RAINBOW_COLORS[i % RAINBOW_COLORS.length];
        p.kind = i % 3 === 0 ? 'star' : 'confetti';
        p.rotation = Math.random() * Math.PI * 2;
        p.vRot = (Math.random() - 0.5) * 14;
        p.gravity = 320;
      }

      wakeLoop();
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      data-testid="particle-canvas"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
});

ParticleCanvas.displayName = 'ParticleCanvas';
