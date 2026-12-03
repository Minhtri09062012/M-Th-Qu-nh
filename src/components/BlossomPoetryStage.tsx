import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BLOSSOM_POEMS } from '../data/tributeContent';
import { soundEngine } from '../utils/soundEffects';

interface BlossomPoetryStageProps {
  onComplete: () => void;
}

export function BlossomPoetryStage({ onComplete }: BlossomPoetryStageProps) {
  const [poemIndex, setPoemIndex] = useState(0);
  const [dissolving, setDissolving] = useState(false);

  const currentPoem = BLOSSOM_POEMS[poemIndex];
  const isLastPoem = poemIndex === BLOSSOM_POEMS.length - 1;

  // Play delicate harmonic chime as each poem condenses from the petals
  useEffect(() => {
    soundEngine.playPoemChime(poemIndex);
  }, [poemIndex]);

  const advance = useCallback(() => {
    if (dissolving) return;
    if (!isLastPoem) {
      setPoemIndex((prev) => prev + 1);
    } else {
      setDissolving(true);
      setTimeout(() => {
        onComplete();
      }, 950);
    }
  }, [dissolving, isLastPoem, onComplete]);

  // Smooth auto-pacing through the 3 blossom-condensed poems
  useEffect(() => {
    if (dissolving) return;
    const duration = isLastPoem ? 4400 : 4200;
    const timer = setTimeout(() => {
      advance();
    }, duration);
    return () => clearTimeout(timer);
  }, [poemIndex, isLastPoem, dissolving, advance]);

  return (
    <section
      aria-label="Những bài thơ ngưng kết từ hoa đào"
      onClick={advance}
      className="relative flex flex-col items-center justify-center w-full max-w-4xl mx-auto px-6 py-10 min-h-[60vh] cursor-pointer select-none"
    >
      {/* Soft rose-gold ambient halo where petals condense into verse */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-1/2 -translate-y-1/2 h-72 rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(244, 143, 177, 0.22) 0%, rgba(251, 191, 36, 0.08) 45%, transparent 75%)',
        }}
      />

      <AnimatePresence mode="wait">
        {!dissolving && (
          <motion.div
            key={currentPoem.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 1.05,
              filter: 'blur(10px)',
              y: -16,
              transition: { duration: 0.75, ease: [0.4, 0, 0.2, 1] },
            }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center text-center max-w-2xl"
          >
            {/* Delicate blossom emblem above stanza */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6, rotate: -25 }}
              animate={{ opacity: 0.9, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5"
              aria-hidden="true"
            >
              <PeachBlossomEmblem />
            </motion.div>

            {/* Poem stanza lines condensing from soft blur into crisp ink */}
            <div className="space-y-3 sm:space-y-4">
              {currentPoem.lines.map((line, idx) => (
                <motion.p
                  key={line}
                  initial={{
                    opacity: 0,
                    y: 16,
                    letterSpacing: '0.14em',
                    filter: 'blur(9px)',
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    letterSpacing: '0.01em',
                    filter: 'blur(0px)',
                  }}
                  transition={{
                    duration: 1.15,
                    delay: 0.18 + idx * 0.28,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="font-serif italic text-xl sm:text-3xl leading-relaxed text-[#FCEEF2] drop-shadow-[0_4px_24px_rgba(244,114,182,0.35)]"
                >
                  {line}
                </motion.p>
              ))}
            </div>

            {/* Subtle blossom progress indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="mt-10 flex items-center gap-3"
              aria-hidden="true"
            >
              {BLOSSOM_POEMS.map((poem, idx) => (
                <span
                  key={poem.id}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    idx === poemIndex
                      ? 'w-7 bg-rose-300/90'
                      : idx < poemIndex
                      ? 'w-2 bg-rose-300/45'
                      : 'w-2 bg-stone-500/40'
                  }`}
                />
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function PeachBlossomEmblem() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 20 20)`}>
          <path
            d="M20 20 C24.5 16 25 8 20 5 C15 8 15.5 16 20 20 Z"
            fill="url(#emblemPetal)"
          />
        </g>
      ))}
      <circle cx="20" cy="20" r="2.6" fill="#FDE047" />
      <defs>
        <linearGradient id="emblemPetal" x1="20" y1="5" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F47296" />
          <stop offset="100%" stopColor="#FCE7F3" />
        </linearGradient>
      </defs>
    </svg>
  );
}
