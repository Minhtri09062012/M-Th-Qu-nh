import { useEffect, useRef } from 'react';

export type FireIntensity = 'idle' | 'spark' | 'burning' | 'embers';

interface FireCanvasProps {
  intensity: FireIntensity;
}

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'tongue' | 'spark' | 'ash' | 'smoke';
  hue: number;
  angle: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  seed: number;
}

export function FireCanvas({ intensity }: FireCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef<FireIntensity>(intensity);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    let animId = 0;
    let time = 0;
    let glowOpacity = 0;

    const spawn = (mode: FireIntensity) => {
      const cx = width * 0.5;
      const cy = height * 0.52;
      const bookW = Math.min(width * 0.78, 820);
      const bookH = Math.min(height * 0.58, 480);

      if (mode === 'spark') {
        const sx = cx + bookW * 0.25 + (Math.random() - 0.5) * 90;
        const sy = cy + bookH * 0.12 + (Math.random() - 0.5) * 60;
        particles.push({
          x: sx,
          y: sy,
          prevX: sx,
          prevY: sy,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -1.1 - Math.random() * 1.8,
          size: 1.6 + Math.random() * 2.2,
          alpha: 0.95,
          life: 0,
          maxLife: 40 + Math.random() * 35,
          kind: 'spark',
          hue: 26 + Math.random() * 20,
          angle: 0,
          spin: 0,
          flip: 0,
          flipSpeed: 0,
          seed: Math.random() * 100,
        });
        return;
      }

      if (mode === 'burning') {
        // Spawn concentrated along a rising burning wave across the book
        const rx = cx + (Math.random() - 0.5) * bookW * 0.96;
        const ry = cy + (Math.random() - 0.35) * bookH * 0.78;
        const roll = Math.random();

        if (roll < 0.42) {
          // Teardrop flame tongue
          particles.push({
            x: rx,
            y: ry + 24,
            prevX: rx,
            prevY: ry + 24,
            vx: (Math.random() - 0.5) * 1.1,
            vy: -2.6 - Math.random() * 4.2,
            size: 22 + Math.random() * 44,
            alpha: 0.65 + Math.random() * 0.3,
            life: 0,
            maxLife: 24 + Math.random() * 22,
            kind: 'tongue',
            hue: 10 + Math.random() * 32,
            angle: (Math.random() - 0.5) * 0.25,
            spin: (Math.random() - 0.5) * 0.02,
            flip: 0,
            flipSpeed: 0,
            seed: Math.random() * 100,
          });
        } else if (roll < 0.72) {
          // High-velocity glowing ember spark with trail
          particles.push({
            x: rx,
            y: ry,
            prevX: rx,
            prevY: ry,
            vx: (Math.random() - 0.5) * 3.2,
            vy: -2.8 - Math.random() * 5.2,
            size: 1.2 + Math.random() * 2.6,
            alpha: 1,
            life: 0,
            maxLife: 45 + Math.random() * 55,
            kind: 'spark',
            hue: 26 + Math.random() * 24,
            angle: 0,
            spin: 0,
            flip: 0,
            flipSpeed: 0,
            seed: Math.random() * 100,
          });
        } else if (roll < 0.92) {
          // Tumbling 3D charred paper ash flake
          particles.push({
            x: rx,
            y: ry,
            prevX: rx,
            prevY: ry,
            vx: (Math.random() - 0.5) * 2.4,
            vy: -1.4 - Math.random() * 2.6,
            size: 5 + Math.random() * 10,
            alpha: 0.92,
            life: 0,
            maxLife: 75 + Math.random() * 65,
            kind: 'ash',
            hue: 18 + Math.random() * 14,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.12,
            flip: Math.random() * Math.PI,
            flipSpeed: 0.08 + Math.random() * 0.12,
            seed: Math.random() * 100,
          });
        } else {
          // Rising warm smoke wisp
          particles.push({
            x: rx,
            y: ry - 24,
            prevX: rx,
            prevY: ry - 24,
            vx: (Math.random() - 0.5) * 1.1,
            vy: -1.5 - Math.random() * 2.0,
            size: 40 + Math.random() * 65,
            alpha: 0.18,
            life: 0,
            maxLife: 65 + Math.random() * 45,
            kind: 'smoke',
            hue: 20,
            angle: 0,
            spin: 0,
            flip: 0,
            flipSpeed: 0,
            seed: Math.random() * 100,
          });
        }
        return;
      }

      if (mode === 'embers') {
        const ex = Math.random() * width;
        const ey = height + 12;
        particles.push({
          x: ex,
          y: ey,
          prevX: ex,
          prevY: ey,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -0.5 - Math.random() * 1.0,
          size: 1.1 + Math.random() * 2.1,
          alpha: 0.78,
          life: 0,
          maxLife: 170 + Math.random() * 140,
          kind: 'spark',
          hue: 32 + Math.random() * 18,
          angle: 0,
          spin: 0,
          flip: 0,
          flipSpeed: 0,
          seed: Math.random() * 100,
        });
      }
    };

    const drawFlameTongue = (p: Particle, progress: number) => {
      const fade = Math.sin(progress * Math.PI) * p.alpha;
      const w = p.size * (1 - progress * 0.52) * 0.58;
      const h = p.size * (1.55 - progress * 0.4);
      const sway = Math.sin(time * 0.16 + p.seed) * w * 0.35;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      const grad = ctx.createRadialGradient(0, -h * 0.18, w * 0.08, 0, -h * 0.35, h);
      grad.addColorStop(0, `hsla(${p.hue + 28}, 100%, 88%, ${fade})`);
      grad.addColorStop(0.28, `hsla(${p.hue + 12}, 100%, 60%, ${fade * 0.85})`);
      grad.addColorStop(0.65, `hsla(${p.hue}, 96%, 45%, ${fade * 0.45})`);
      grad.addColorStop(1, `hsla(${p.hue - 10}, 90%, 22%, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.35);
      ctx.bezierCurveTo(w, h * 0.15, w * 0.75, -h * 0.45, sway, -h);
      ctx.bezierCurveTo(-w * 0.75, -h * 0.45, -w, h * 0.15, 0, h * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);
      const mode = intensityRef.current;

      // Smoothly animate warm firelight atmospheric bloom
      const targetGlow = mode === 'burning' ? 1 : mode === 'spark' ? 0.25 : 0;
      glowOpacity += (targetGlow - glowOpacity) * 0.08;

      if (glowOpacity > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gx = width * 0.5;
        const gy = height * 0.52;
        const r = Math.min(width, height) * 0.65;
        const bloom = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
        bloom.addColorStop(0, `rgba(255, 130, 30, ${0.26 * glowOpacity})`);
        bloom.addColorStop(0.45, `rgba(215, 58, 12, ${0.14 * glowOpacity})`);
        bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        const count =
          mode === 'burning' ? 20 : mode === 'spark' ? 3 : mode === 'embers' ? 1 : 0;
        for (let i = 0; i < count; i++) {
          if (mode === 'embers' && Math.random() > 0.35) continue;
          spawn(mode);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        p.prevX = p.x;
        p.prevY = p.y;

        const swirl = Math.sin(time * 0.06 + p.seed + p.life * 0.05) * (p.kind === 'ash' ? 0.8 : 0.45);
        p.x += p.vx + swirl;
        p.y += p.vy;
        p.angle += p.spin;
        p.flip += p.flipSpeed;

        if (p.kind === 'tongue') {
          drawFlameTongue(p, progress);
        } else if (p.kind === 'spark') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const flicker = 0.65 + 0.35 * Math.sin(time * 0.35 + p.seed);
          const fade = Math.sin(progress * Math.PI) * p.alpha * flicker;
          // Luminous motion-trail spark
          ctx.strokeStyle = `hsla(${p.hue + 14}, 100%, 75%, ${fade})`;
          ctx.lineWidth = p.size * (1 - progress * 0.4);
          ctx.lineCap = 'round';
          ctx.shadowColor = `hsla(${p.hue}, 100%, 55%, ${fade})`;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        } else if (p.kind === 'ash') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(Math.cos(p.flip), 1);
          const fade = (1 - progress) * p.alpha;
          const emberHot = Math.max(0, 1 - progress * 2.2);
          // Charred ash flake with glowing ember rim while hot
          ctx.fillStyle = `rgba(26, 20, 18, ${fade})`;
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.5, -p.size * 0.25);
          ctx.lineTo(p.size * 0.45, -p.size * 0.4);
          ctx.lineTo(p.size * 0.5, p.size * 0.3);
          ctx.lineTo(-p.size * 0.35, p.size * 0.4);
          ctx.closePath();
          ctx.fill();

          if (emberHot > 0.05) {
            ctx.strokeStyle = `rgba(255, 130, 32, ${emberHot * fade})`;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
          ctx.restore();
        } else if (p.kind === 'smoke') {
          ctx.save();
          const radius = p.size * (0.7 + progress * 0.9);
          const fade = Math.sin(progress * Math.PI) * p.alpha;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
          grad.addColorStop(0, `rgba(52, 34, 24, ${fade})`);
          grad.addColorStop(1, 'rgba(18, 12, 10, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
