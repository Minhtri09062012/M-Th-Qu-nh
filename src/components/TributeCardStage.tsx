import { useEffect, useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import {
  TRIBUTE_CARD_IMAGE,
  INVITATION_CARD_IMAGE,
} from '../data/tributeContent';
import { soundEngine } from '../utils/soundEffects';
import type { FireRingState } from './PeachBlossomCanvas';

interface TributeCardStageProps {
  fireRingRef: React.MutableRefObject<FireRingState>;
}

function buildSpreadingFirePath(
  cx: number,
  cy: number,
  baseRadius: number,
  phase: number
): string {
  if (baseRadius <= 0.5) return '';
  const points = 64;
  const coords: string[] = [];

  for (let i = 0; i < points; i++) {
    const theta = (i / points) * Math.PI * 2;
    const n1 = Math.sin(theta * 5 + phase * 1.5) * 0.11;
    const n2 = Math.cos(theta * 11 - phase * 2.2) * 0.06;
    const n3 = Math.sin(theta * 17 + phase * 3.1) * 0.035;
    const r = Math.max(0, baseRadius * (1 + n1 + n2 + n3));
    const x = cx + Math.cos(theta) * r;
    const y = cy + Math.sin(theta) * r * 0.88;
    coords.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return `${coords.join(' ')} Z`;
}

export function TributeCardStage({ fireRingRef }: TributeCardStageProps) {
  const [phase, setPhase] = useState<'card' | 'burning' | 'invitation'>('card');
  const [burnProgress, setBurnProgress] = useState(0); // 0..100
  const [burnTick, setBurnTick] = useState(0);
  const [clickOriginSvg, setClickOriginSvg] = useState({ x: 500, y: 282 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const screenOriginRef = useRef({ x: 0, y: 0, maxRadius: 700 });

  useEffect(() => {
    soundEngine.playCardReveal();
    return () => {
      fireRingRef.current.active = false;
    };
  }, [fireRingRef]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleCardClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (phase === 'burning') return;

    if (phase === 'invitation') {
      setLightboxOpen(true);
      return;
    }

    const rect = cardContainerRef.current?.getBoundingClientRect();
    if (rect) {
      const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      setClickOriginSvg({ x: relX * 1000, y: relY * 564 });

      const dx = Math.max(e.clientX - rect.left, rect.right - e.clientX);
      const dy = Math.max(e.clientY - rect.top, rect.bottom - e.clientY);
      const maxRadius = Math.hypot(dx, dy) * 1.18;

      screenOriginRef.current = {
        x: e.clientX,
        y: e.clientY,
        maxRadius,
      };
      fireRingRef.current = {
        active: true,
        cx: e.clientX,
        cy: e.clientY,
        radiusPx: 4,
      };
    }

    soundEngine.playFireSpread();
    setPhase('burning');
  };

  // Drive silky smooth expanding fire streak across the card
  useEffect(() => {
    if (phase !== 'burning') return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      fireRingRef.current.active = false;
      setBurnProgress(100);
      setPhase('invitation');
      soundEngine.playInvitationReveal();
      return;
    }

    const startTime = performance.now();
    const duration = 2350;
    let frameId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      // Smooth ease-in-out cubic progression
      const eased =
        ratio < 0.5
          ? 4 * ratio * ratio * ratio
          : 1 - Math.pow(-2 * ratio + 2, 3) / 2;

      setBurnProgress(eased * 100);
      setBurnTick(elapsed * 0.0045);

      fireRingRef.current = {
        active: ratio < 0.96,
        cx: screenOriginRef.current.x,
        cy: screenOriginRef.current.y,
        radiusPx: eased * screenOriginRef.current.maxRadius,
      };

      if (ratio < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        fireRingRef.current.active = false;
        setPhase('invitation');
        soundEngine.playInvitationReveal();
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frameId);
      fireRingRef.current.active = false;
    };
  }, [phase, fireRingRef]);

  const burnHolePath = useMemo(() => {
    if (phase !== 'burning' || burnProgress <= 0) return '';
    // Ensure enough radius to clear any corner of the 1000x564 viewBox
    const radius = (burnProgress / 100) * 1380;
    return buildSpreadingFirePath(
      clickOriginSvg.x,
      clickOriginSvg.y,
      radius,
      burnTick
    );
  }, [phase, burnProgress, burnTick, clickOriginSvg]);

  return (
    <section
      aria-label={
        phase === 'invitation'
          ? 'Thư mời kỷ yếu lớp 9A2'
          : 'Tấm thiệp tri ân Cô Mã Thị Quỳnh'
      }
      className="relative flex flex-col items-center justify-center w-full max-w-5xl mx-auto px-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[960px]"
      >
        {/* Warm ambient halo behind card (shifts from rose-gold to warm ember during burn) */}
        <div
          aria-hidden="true"
          className={`absolute -inset-8 rounded-2xl blur-3xl pointer-events-none transition-colors duration-700 ${
            phase === 'burning'
              ? 'bg-orange-500/30'
              : phase === 'invitation'
              ? 'bg-sky-400/15'
              : 'bg-amber-500/18'
          }`}
        />

        <div
          ref={cardContainerRef}
          className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#1D1612] border border-amber-200/25 shadow-[0_36px_100px_rgba(0,0,0,0.85)]"
        >
          {/* Underlying Layer: Thư mời (revealed smoothly through the expanding fire hole) */}
          <img
            src={INVITATION_CARD_IMAGE}
            alt="Thư mời sự kiện lớp 9A2 — 6/12/2026 tại FPT school BG"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover select-none"
          />

          {/* Top Layer: Tấm thiệp tri ân (burns away outward from click point) */}
          {phase !== 'invitation' && (
            <div
              className="absolute inset-0 w-full h-full"
              style={
                phase === 'burning' && burnHolePath
                  ? {
                      maskImage: 'url(#card-fire-mask)',
                      WebkitMaskImage: 'url(#card-fire-mask)',
                      maskSize: '100% 100%',
                      WebkitMaskSize: '100% 100%',
                    }
                  : undefined
              }
            >
              <svg
                width="0"
                height="0"
                aria-hidden="true"
                className="absolute pointer-events-none"
              >
                <defs>
                  <mask
                    id="card-fire-mask"
                    maskUnits="objectBoundingBox"
                    maskContentUnits="objectBoundingBox"
                  >
                    <rect x="0" y="0" width="1" height="1" fill="white" />
                    {burnHolePath && (
                      <g transform="scale(0.001, 0.001773)">
                        <path d={burnHolePath} fill="black" />
                      </g>
                    )}
                  </mask>
                </defs>
              </svg>

              <img
                src={TRIBUTE_CARD_IMAGE}
                alt="Tấm thiệp tri ân Cô Mã Thị Quỳnh của tập thể lớp 9A2"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />
            </div>
          )}

          {/* Incandescent Fire Streak Rim synced to the expanding hole */}
          {phase === 'burning' && burnHolePath && (
            <svg
              viewBox="0 0 1000 564"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
            >
              <defs>
                <filter
                  id="card-ember-glow"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                >
                  <feGaussianBlur stdDeviation="5.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Charred outer rim */}
              <path
                d={burnHolePath}
                fill="none"
                stroke="rgba(26, 12, 6, 0.9)"
                strokeWidth="26"
                strokeLinejoin="round"
              />
              {/* Blazing orange-crimson ring */}
              <path
                d={burnHolePath}
                fill="none"
                stroke="rgba(234, 88, 12, 0.96)"
                strokeWidth="13"
                strokeLinejoin="round"
                filter="url(#card-ember-glow)"
              />
              {/* Incandescent white-gold fire edge */}
              <path
                d={burnHolePath}
                fill="none"
                stroke="rgba(254, 240, 138, 0.98)"
                strokeWidth="4"
                strokeLinejoin="round"
                filter="url(#card-ember-glow)"
              />
            </svg>
          )}

          {/* Direct Click Surface */}
          <button
            type="button"
            onClick={handleCardClick}
            disabled={phase === 'burning'}
            aria-label={
              phase === 'card'
                ? 'Bấm vào tấm thiệp để mở thư mời'
                : 'Phóng to thư mời'
            }
            className={`absolute inset-0 z-30 w-full h-full bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              phase === 'card'
                ? 'cursor-pointer'
                : phase === 'invitation'
                ? 'cursor-zoom-in'
                : 'cursor-default'
            }`}
          />
        </div>
      </motion.div>

      {/* Lightbox Fullscreen View for the Invitation */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Thư mời lớp 9A2"
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Đóng"
              className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-11 h-11 rounded-md bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-stone-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.25 }}
              src={INVITATION_CARD_IMAGE}
              alt="Thư mời sự kiện lớp 9A2 — 6/12/2026 tại FPT school BG"
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[92vh] rounded-lg shadow-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
