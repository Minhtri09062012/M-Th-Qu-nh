import { useEffect, useRef } from 'react';

export type BlossomMode = 'idle' | 'burst' | 'stream' | 'ambient';

interface PeachBlossomCanvasProps {
  mode: BlossomMode;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'blossom' | 'petal' | 'pollen';
  tint: number; // 0..1 pink palette variation
  seed: number;
  targetSwirl?: boolean;
}

export function PeachBlossomCanvas({ mode }: PeachBlossomCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<BlossomMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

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

    const petals: Petal[] = [];
    let animId = 0;
    let time = 0;
    let burstInjected = false;

    const spawnBurstWave = () => {
      const cx = width * 0.5;
      const cy = height * 0.54;
      for (let i = 0; i < 85; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = 2.6 + Math.random() * 5.8;
        const roll = Math.random();
        petals.push({
          x: cx + (Math.random() - 0.5) * 120,
          y: cy + (Math.random() - 0.5) * 36,
          vx: Math.cos(angle) * speed * 1.15,
          vy: Math.sin(angle) * speed - 0.8,
          size: roll < 0.28 ? 9 + Math.random() * 7 : 6 + Math.random() * 7,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.08,
          tilt: Math.random() * Math.PI,
          vTilt: 0.04 + Math.random() * 0.06,
          alpha: 0.88 + Math.random() * 0.12,
          life: 0,
          maxLife: 135 + Math.random() * 110,
          kind: roll < 0.28 ? 'blossom' : roll < 0.84 ? 'petal' : 'pollen',
          tint: Math.random(),
          seed: Math.random() * 100,
          targetSwirl: true,
        });
      }
    };

    const spawnStreamParticle = (currentMode: BlossomMode) => {
      if (currentMode === 'burst') {
        const cx = width * 0.5;
        const cy = height * 0.54;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
        const speed = 2.2 + Math.random() * 4.2;
        const roll = Math.random();
        petals.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 28,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: roll < 0.3 ? 9 + Math.random() * 6 : 6 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.07,
          tilt: Math.random() * Math.PI,
          vTilt: 0.03 + Math.random() * 0.06,
          alpha: 0.9,
          life: 0,
          maxLife: 140 + Math.random() * 90,
          kind: roll < 0.3 ? 'blossom' : roll < 0.85 ? 'petal' : 'pollen',
          tint: Math.random(),
          seed: Math.random() * 100,
          targetSwirl: true,
        });
        return;
      }

      if (currentMode === 'stream') {
        // Flowing ribbon of peach blossoms from bottom-left / left sweeping through center to upper-right
        const fromLeft = Math.random() < 0.72;
        const x = fromLeft ? -20 : Math.random() * width * 0.45;
        const y = fromLeft
          ? height * (0.25 + Math.random() * 0.65)
          : height + 20;
        const roll = Math.random();
        petals.push({
          x,
          y,
          vx: 1.9 + Math.random() * 2.4,
          vy: -0.9 - Math.random() * 1.4,
          size: roll < 0.24 ? 9 + Math.random() * 7 : 6 + Math.random() * 7,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.06,
          tilt: Math.random() * Math.PI,
          vTilt: 0.03 + Math.random() * 0.05,
          alpha: 0.85,
          life: 0,
          maxLife: 240 + Math.random() * 130,
          kind: roll < 0.24 ? 'blossom' : roll < 0.82 ? 'petal' : 'pollen',
          tint: Math.random(),
          seed: Math.random() * 100,
        });
        return;
      }

      if (currentMode === 'ambient') {
        const roll = Math.random();
        petals.push({
          x: Math.random() * width * 1.15 - width * 0.1,
          y: -18,
          vx: 0.35 + Math.random() * 0.65,
          vy: 0.75 + Math.random() * 0.95,
          size: roll < 0.2 ? 8 + Math.random() * 5 : 5 + Math.random() * 5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.035,
          tilt: Math.random() * Math.PI,
          vTilt: 0.02 + Math.random() * 0.04,
          alpha: 0.72,
          life: 0,
          maxLife: 320 + Math.random() * 140,
          kind: roll < 0.2 ? 'blossom' : roll < 0.85 ? 'petal' : 'pollen',
          tint: Math.random(),
          seed: Math.random() * 100,
        });
      }
    };

    const getPetalColor = (tint: number, alpha: number) => {
      if (tint < 0.33) return `rgba(253, 212, 222, ${alpha})`; // Soft blush ivory-pink
      if (tint < 0.68) return `rgba(248, 165, 187, ${alpha})`; // Classic Hanoi peach blossom pink
      return `rgba(239, 118, 152, ${alpha})`; // Deep rose-peach
    };

    const drawSinglePetal = (p: Petal, fade: number) => {
      const s = p.size;
      const squash = 0.45 + 0.55 * Math.abs(Math.cos(p.tilt));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, squash);

      const grad = ctx.createRadialGradient(0, -s * 0.15, s * 0.1, 0, 0, s);
      grad.addColorStop(0, `rgba(255, 240, 244, ${fade})`);
      grad.addColorStop(0.55, getPetalColor(p.tint, fade));
      grad.addColorStop(1, `rgba(219, 90, 128, ${fade * 0.92})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.8);
      ctx.bezierCurveTo(s * 0.85, s * 0.35, s * 0.9, -s * 0.55, 0, -s * 0.85);
      ctx.bezierCurveTo(-s * 0.9, -s * 0.55, -s * 0.85, s * 0.35, 0, s * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawFivePetalBlossom = (p: Petal, fade: number) => {
      const s = p.size;
      const squash = 0.58 + 0.42 * Math.abs(Math.cos(p.tilt));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, squash);

      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        const grad = ctx.createRadialGradient(0, -s * 0.55, 0, 0, -s * 0.55, s * 0.72);
        grad.addColorStop(0, `rgba(255, 232, 238, ${fade})`);
        grad.addColorStop(0.5, getPetalColor(p.tint, fade));
        grad.addColorStop(1, `rgba(214, 78, 118, ${fade * 0.9})`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(s * 0.52, -s * 0.25, s * 0.55, -s * 1.05, 0, -s * 1.12);
        ctx.bezierCurveTo(-s * 0.55, -s * 1.05, -s * 0.52, -s * 0.25, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Golden-crimson stamen core
      ctx.fillStyle = `rgba(250, 204, 21, ${fade})`;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.19, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const tick = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);
      const currentMode = modeRef.current;

      if (currentMode === 'burst' && !burstInjected && !prefersReducedMotion) {
        burstInjected = true;
        spawnBurstWave();
      } else if (currentMode !== 'burst') {
        burstInjected = false;
      }

      if (!prefersReducedMotion) {
        if (currentMode === 'burst') {
          for (let i = 0; i < 4; i++) spawnStreamParticle('burst');
        } else if (currentMode === 'stream') {
          if (time % 2 === 0) spawnStreamParticle('stream');
          if (Math.random() < 0.65) spawnStreamParticle('stream');
        } else if (currentMode === 'ambient') {
          if (time % 7 === 0) spawnStreamParticle('ambient');
        }
      }

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          petals.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const waveY = Math.sin(time * 0.04 + p.seed + p.x * 0.008) * 0.55;
        const waveX = Math.cos(time * 0.03 + p.seed) * 0.35;

        if (p.targetSwirl && currentMode === 'burst') {
          // Gentle deceleration after initial burst
          p.vx *= 0.988;
          p.vy = p.vy * 0.985 + 0.015;
        }

        p.x += p.vx + waveX;
        p.y += p.vy + waveY;
        p.rotation += p.vRot;
        p.tilt += p.vTilt;

        const fade =
          progress < 0.12
            ? (progress / 0.12) * p.alpha
            : progress > 0.78
            ? ((1 - progress) / 0.22) * p.alpha
            : p.alpha;

        if (p.kind === 'pollen') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(253, 224, 145, ${fade * 0.85})`;
          ctx.shadowColor = `rgba(249, 168, 212, ${fade})`;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.24, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'blossom') {
          drawFivePetalBlossom(p, fade);
        } else {
          drawSinglePetal(p, fade);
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
