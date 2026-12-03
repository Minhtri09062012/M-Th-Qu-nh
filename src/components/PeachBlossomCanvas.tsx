import { useEffect, useRef } from 'react';

export type BlossomMode = 'idle' | 'burst' | 'stream' | 'ambient';

export interface FireRingState {
  active: boolean;
  cx: number;
  cy: number;
  radiusPx: number;
}

interface PeachBlossomCanvasProps {
  mode: BlossomMode;
  fireRingRef?: React.MutableRefObject<FireRingState>;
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
  tint: number;
  seed: number;
  fromBurst?: boolean;
}

interface FireParticle {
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
  kind: 'flame' | 'spark' | 'ash';
  hue: number;
  seed: number;
}

export function PeachBlossomCanvas({
  mode,
  fireRingRef,
}: PeachBlossomCanvasProps) {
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
    const fireParticles: FireParticle[] = [];
    let animId = 0;
    let time = 0;
    let burstInjected = false;

    const spawnBurstWave = () => {
      const cx = width * 0.5;
      const cy = height * 0.54;
      for (let i = 0; i < 95; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.05;
        const speed = 2.4 + Math.random() * 5.2;
        const roll = Math.random();
        petals.push({
          x: cx + (Math.random() - 0.5) * 110,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed * 1.15,
          vy: Math.sin(angle) * speed - 0.7,
          size: roll < 0.28 ? 9 + Math.random() * 7 : 6 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.055,
          tilt: Math.random() * Math.PI,
          vTilt: 0.025 + Math.random() * 0.045,
          alpha: 0.9,
          life: 0,
          maxLife: 155 + Math.random() * 110,
          kind: roll < 0.28 ? 'blossom' : roll < 0.84 ? 'petal' : 'pollen',
          tint: Math.random(),
          seed: Math.random() * 100,
          fromBurst: true,
        });
      }
    };

    const spawnStreamParticle = (currentMode: BlossomMode) => {
      if (currentMode === 'burst') {
        const cx = width * 0.5;
        const cy = height * 0.54;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
        const speed = 2.0 + Math.random() * 3.8;
        const roll = Math.random();
        petals.push({
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: roll < 0.3 ? 9 + Math.random() * 6 : 6 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.05,
          tilt: Math.random() * Math.PI,
          vTilt: 0.025 + Math.random() * 0.045,
          alpha: 0.9,
          life: 0,
          maxLife: 155 + Math.random() * 90,
          kind: roll < 0.3 ? 'blossom' : roll < 0.85 ? 'petal' : 'pollen',
          tint: Math.random(),
          seed: Math.random() * 100,
          fromBurst: true,
        });
        return;
      }

      if (currentMode === 'stream') {
        const fromLeft = Math.random() < 0.72;
        const x = fromLeft ? -24 : Math.random() * width * 0.45;
        const y = fromLeft
          ? height * (0.22 + Math.random() * 0.68)
          : height + 24;
        const roll = Math.random();
        petals.push({
          x,
          y,
          vx: 1.7 + Math.random() * 2.1,
          vy: -0.75 - Math.random() * 1.25,
          size: roll < 0.24 ? 9 + Math.random() * 7 : 6 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.045,
          tilt: Math.random() * Math.PI,
          vTilt: 0.022 + Math.random() * 0.04,
          alpha: 0.85,
          life: 0,
          maxLife: 250 + Math.random() * 130,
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
          vx: 0.3 + Math.random() * 0.55,
          vy: 0.68 + Math.random() * 0.85,
          size: roll < 0.2 ? 8 + Math.random() * 5 : 5 + Math.random() * 5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.03,
          tilt: Math.random() * Math.PI,
          vTilt: 0.018 + Math.random() * 0.035,
          alpha: 0.72,
          life: 0,
          maxLife: 340 + Math.random() * 140,
          kind: roll < 0.2 ? 'blossom' : roll < 0.85 ? 'petal' : 'pollen',
          tint: Math.random(),
          seed: Math.random() * 100,
        });
      }
    };

    const spawnFireRingParticles = (ring: FireRingState) => {
      if (!ring.active || ring.radiusPx <= 2) return;
      const emitCount = 14;
      for (let i = 0; i < emitCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const wobble = 1 + Math.sin(theta * 5 + time * 0.08) * 0.12;
        const r = ring.radiusPx * wobble;
        const px = ring.cx + Math.cos(theta) * r;
        const py = ring.cy + Math.sin(theta) * r * 0.88;
        const roll = Math.random();

        if (roll < 0.45) {
          fireParticles.push({
            x: px,
            y: py,
            prevX: px,
            prevY: py,
            vx: Math.cos(theta) * (0.4 + Math.random() * 1.1),
            vy: -1.6 - Math.random() * 2.8,
            size: 16 + Math.random() * 26,
            alpha: 0.65 + Math.random() * 0.25,
            life: 0,
            maxLife: 20 + Math.random() * 16,
            kind: 'flame',
            hue: 14 + Math.random() * 30,
            seed: Math.random() * 100,
          });
        } else if (roll < 0.82) {
          fireParticles.push({
            x: px,
            y: py,
            prevX: px,
            prevY: py,
            vx: Math.cos(theta) * (0.8 + Math.random() * 2.2),
            vy: -2.0 - Math.random() * 3.8,
            size: 1.3 + Math.random() * 2.2,
            alpha: 0.95,
            life: 0,
            maxLife: 36 + Math.random() * 40,
            kind: 'spark',
            hue: 26 + Math.random() * 22,
            seed: Math.random() * 100,
          });
        } else {
          fireParticles.push({
            x: px,
            y: py,
            prevX: px,
            prevY: py,
            vx: (Math.random() - 0.5) * 1.8,
            vy: -1.0 - Math.random() * 1.8,
            size: 4 + Math.random() * 6,
            alpha: 0.85,
            life: 0,
            maxLife: 50 + Math.random() * 35,
            kind: 'ash',
            hue: 18,
            seed: Math.random() * 100,
          });
        }
      }
    };

    const getPetalColor = (tint: number, alpha: number) => {
      if (tint < 0.33) return `rgba(253, 212, 222, ${alpha})`;
      if (tint < 0.68) return `rgba(248, 165, 187, ${alpha})`;
      return `rgba(239, 118, 152, ${alpha})`;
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
          if (Math.random() < 0.7) spawnStreamParticle('stream');
        } else if (currentMode === 'ambient') {
          if (time % 6 === 0) spawnStreamParticle('ambient');
        }

        if (fireRingRef?.current.active) {
          spawnFireRingParticles(fireRingRef.current);
        }
      }

      // Draw peach blossoms
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          petals.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const waveY = Math.sin(time * 0.032 + p.seed + p.x * 0.006) * 0.45;
        const waveX = Math.cos(time * 0.025 + p.seed) * 0.28;

        if (p.fromBurst && currentMode === 'burst') {
          p.vx *= 0.99;
          p.vy = p.vy * 0.988 + 0.012;
        }

        p.x += p.vx + waveX;
        p.y += p.vy + waveY;
        p.rotation += p.vRot;
        p.tilt += p.vTilt;

        // Smooth sine-eased opacity envelope
        const easeIn = Math.min(1, progress / 0.14);
        const easeOut = progress > 0.72 ? 1 - (progress - 0.72) / 0.28 : 1;
        const fade = easeIn * easeIn * easeOut * p.alpha;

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

      // Draw spreading fire-ring flames, sparks & ash
      for (let i = fireParticles.length - 1; i >= 0; i--) {
        const f = fireParticles[i];
        f.life += 1;
        if (f.life >= f.maxLife) {
          fireParticles.splice(i, 1);
          continue;
        }

        const progress = f.life / f.maxLife;
        f.prevX = f.x;
        f.prevY = f.y;
        f.x += f.vx + Math.sin(time * 0.08 + f.seed) * 0.35;
        f.y += f.vy;

        if (f.kind === 'flame') {
          const fade = Math.sin(progress * Math.PI) * f.alpha;
          const r = f.size * (1 - progress * 0.45);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
          grad.addColorStop(0, `hsla(${f.hue + 24}, 100%, 84%, ${fade})`);
          grad.addColorStop(0.42, `hsla(${f.hue}, 96%, 54%, ${fade * 0.75})`);
          grad.addColorStop(1, `hsla(${f.hue - 10}, 90%, 24%, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (f.kind === 'spark') {
          const fade = Math.sin(progress * Math.PI) * f.alpha;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `hsla(${f.hue + 14}, 100%, 74%, ${fade})`;
          ctx.lineWidth = f.size * (1 - progress * 0.35);
          ctx.lineCap = 'round';
          ctx.shadowColor = `hsla(${f.hue}, 100%, 55%, ${fade})`;
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.moveTo(f.prevX, f.prevY);
          ctx.lineTo(f.x, f.y);
          ctx.stroke();
          ctx.restore();
        } else {
          const fade = (1 - progress) * f.alpha;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(progress * 4 + f.seed);
          ctx.fillStyle = `rgba(26, 18, 14, ${fade})`;
          ctx.fillRect(-f.size * 0.5, -f.size * 0.3, f.size, f.size * 0.6);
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
  }, [fireRingRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
