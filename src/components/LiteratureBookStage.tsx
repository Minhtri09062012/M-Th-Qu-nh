import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BOOK_SPREADS } from '../data/tributeContent';
import { soundEngine } from '../utils/soundEffects';
import type { FireIntensity } from './FireCanvas';

interface LiteratureBookStageProps {
  isBurningPhase: boolean;
  onFireIntensityChange: (intensity: FireIntensity) => void;
  onTriggerBurn: () => void;
  onBurnComplete: () => void;
}

function buildOrganicBurnPath(
  cx: number,
  cy: number,
  baseRadius: number,
  phase: number
): string {
  if (baseRadius <= 0.5) return '';
  const points = 56;
  const coords: string[] = [];

  for (let i = 0; i < points; i++) {
    const theta = (i / points) * Math.PI * 2;
    // Multi-harmonic organic jagged paper-fiber noise
    const n1 = Math.sin(theta * 5 + phase * 1.4) * 0.14;
    const n2 = Math.cos(theta * 11 - phase * 2.1) * 0.08;
    const n3 = Math.sin(theta * 19 + phase * 3.0) * 0.045;
    const r = Math.max(0, baseRadius * (1 + n1 + n2 + n3));
    const x = cx + Math.cos(theta) * r;
    const y = cy + Math.sin(theta) * r * 0.86;
    coords.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return `${coords.join(' ')} Z`;
}

export function LiteratureBookStage({
  isBurningPhase,
  onFireIntensityChange,
  onTriggerBurn,
  onBurnComplete,
}: LiteratureBookStageProps) {
  const [coverOpened, setCoverOpened] = useState(isBurningPhase);
  const [spreadIndex, setSpreadIndex] = useState(
    isBurningPhase ? BOOK_SPREADS.length - 1 : 0
  );
  const [flipping, setFlipping] = useState(false);
  const [solvedSpreads, setSolvedSpreads] = useState<Record<number, boolean>>({});
  const [wrongOption, setWrongOption] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [burnProgress, setBurnProgress] = useState(0); // 0 -> 100
  const [burnTick, setBurnTick] = useState(0);
  const burnStartedRef = useRef(isBurningPhase);

  const currentSpread = BOOK_SPREADS[spreadIndex];
  const isSolved = Boolean(solvedSpreads[spreadIndex]);
  const isFinalSpread = Boolean(currentSpread.isFinalBurnPage);

  // Open hardcover smoothly right after rising out of the envelope
  useEffect(() => {
    if (coverOpened) return;
    const timer = setTimeout(() => {
      soundEngine.playPageTurn();
      setCoverOpened(true);
    }, 480);
    return () => clearTimeout(timer);
  }, [coverOpened]);

  const turnNextPage = useCallback(() => {
    if (flipping || isBurningPhase) return;
    if (spreadIndex < BOOK_SPREADS.length - 1) {
      soundEngine.playPageTurn();
      setWrongOption(null);
      setShowHint(false);
      setFlipping(true);
      setTimeout(() => {
        setSpreadIndex((prev) => Math.min(prev + 1, BOOK_SPREADS.length - 1));
        setFlipping(false);
      }, 600);
    }
  }, [flipping, isBurningPhase, spreadIndex]);

  const turnPrevPage = useCallback(() => {
    if (flipping || isBurningPhase || spreadIndex === 0) return;
    soundEngine.playPageTurn();
    setWrongOption(null);
    setShowHint(false);
    setFlipping(true);
    setTimeout(() => {
      setSpreadIndex((prev) => Math.max(prev - 1, 0));
      setFlipping(false);
    }, 520);
  }, [flipping, isBurningPhase, spreadIndex]);

  const startBurnSequence = useCallback(() => {
    if (burnStartedRef.current) return;
    burnStartedRef.current = true;
    soundEngine.playFireIgnition();
    onFireIntensityChange('burning');
    onTriggerBurn();
  }, [onFireIntensityChange, onTriggerBurn]);

  const handleSelectOption = (option: string) => {
    if (isSolved || isBurningPhase || flipping) return;

    if (option === currentSpread.quiz.correctAnswer) {
      soundEngine.playWaxBreak();
      setWrongOption(null);
      setShowHint(false);
      setSolvedSpreads((prev) => ({ ...prev, [spreadIndex]: true }));

      if (isFinalSpread) {
        // Spark on the chosen word, then engulf book in flames
        onFireIntensityChange('spark');
        setTimeout(() => {
          startBurnSequence();
        }, 720);
      } else {
        // Turn automatically after stamping the answer onto the page
        setTimeout(() => {
          turnNextPage();
        }, 1050);
      }
    } else {
      setWrongOption(option);
      setShowHint(true);
      setTimeout(() => setWrongOption(null), 460);
    }
  };

  // Drive organic burn mask expansion
  useEffect(() => {
    if (!isBurningPhase) {
      setBurnProgress(0);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setBurnProgress(100);
      const t = setTimeout(() => onBurnComplete(), 650);
      return () => clearTimeout(t);
    }

    const startTime = performance.now();
    const duration = 3100;
    let frameId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      // Accelerating fire spread curve
      const eased = Math.pow(ratio, 1.32);
      setBurnProgress(eased * 100);
      setBurnTick(elapsed * 0.004);
      if (ratio < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        onBurnComplete();
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [isBurningPhase, onBurnComplete]);

  // SVG normalized coordinate space 0..1000 x 0..620
  const burnHolePath = useMemo(() => {
    if (!isBurningPhase || burnProgress <= 0) return '';
    // Ignite from the right page blank area (735, 315) and expand across whole book
    const radius = (burnProgress / 100) * 1050;
    return buildOrganicBurnPath(735, 315, radius, burnTick);
  }, [isBurningPhase, burnProgress, burnTick]);

  const coverBurnOpacity = isBurningPhase ? Math.max(0, 1 - burnProgress / 88) : 1;

  return (
    <section
      aria-label="Quyển sách Ngữ văn 9A2"
      className="relative flex items-center justify-center w-full max-w-5xl mx-auto px-4"
    >
      <div className="relative w-full max-w-[880px] perspective-2000 select-none">
        {/* Ambient firelight behind book during burn */}
        {isBurningPhase && (
          <div
            aria-hidden="true"
            className="absolute -inset-16 rounded-full bg-orange-600/35 blur-3xl pointer-events-none"
          />
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 34 }}
          animate={{
            opacity: coverBurnOpacity,
            scale: isBurningPhase ? 1 - burnProgress * 0.0005 : 1,
            y: 0,
          }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-lg shadow-[0_38px_90px_rgba(0,0,0,0.78)]"
          style={
            isBurningPhase && burnHolePath
              ? {
                  maskImage: 'url(#book-burn-mask)',
                  WebkitMaskImage: 'url(#book-burn-mask)',
                  maskSize: '100% 100%',
                  WebkitMaskSize: '100% 100%',
                }
              : undefined
          }
        >
          {/* SVG Mask + Glowing Jagged Ember Edge Filter */}
          <svg
            width="0"
            height="0"
            aria-hidden="true"
            className="absolute pointer-events-none"
          >
            <defs>
              <mask
                id="book-burn-mask"
                maskUnits="objectBoundingBox"
                maskContentUnits="objectBoundingBox"
              >
                <rect x="0" y="0" width="1" height="1" fill="white" />
                {burnHolePath && (
                  <g transform="scale(0.001, 0.0016129)">
                    <path d={burnHolePath} fill="black" />
                  </g>
                )}
              </mask>
            </defs>
          </svg>

          {/* Hardcover Leather Outer Frame */}
          <div
            className="relative rounded-lg p-2.5 sm:p-3.5 border border-amber-200/20"
            style={{
              background:
                'linear-gradient(145deg, #52171C 0%, #380D11 55%, #26070A 100%)',
            }}
          >
            {/* Closed Front Cover Overlay (swings open on enter) */}
            <AnimatePresence>
              {!coverOpened && (
                <motion.div
                  key="closed-cover"
                  initial={{ rotateY: 0 }}
                  exit={{
                    rotateY: -165,
                    opacity: 0,
                    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                  }}
                  style={{ transformOrigin: 'left center' }}
                  className="absolute inset-0 z-30 rounded-lg p-6 sm:p-10 flex flex-col items-center justify-center text-center backface-hidden border border-amber-300/35"
                  aria-hidden="true"
                >
                  <div
                    className="w-full h-full rounded border border-amber-200/45 flex flex-col items-center justify-center p-6"
                    style={{
                      background:
                        'linear-gradient(145deg, #5B1A20 0%, #3D0F14 60%, #2B090C 100%)',
                    }}
                  >
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-200/80 mb-3">
                      Sách Kỷ Yếu Lớp 9A2
                    </p>
                    <h2 className="font-serif text-3xl sm:text-5xl font-bold text-amber-100">
                      Ngữ Văn
                    </h2>
                    <div className="my-4 h-px w-24 bg-amber-200/45" />
                    <p className="font-serif italic text-base sm:text-lg text-amber-100/85">
                      Cô Mã Thị Quỳnh
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Open Two-Page Spread */}
            <div className="relative rounded parchment-surface paper-grain text-[#241B14] overflow-hidden shadow-inner">
              {/* Spine gutter shadow on desktop */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 pointer-events-none z-10"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(60,40,24,0) 0%, rgba(60,40,24,0.16) 46%, rgba(35,22,12,0.28) 50%, rgba(60,40,24,0.14) 54%, rgba(60,40,24,0) 100%)',
                }}
              />

              {/* Red silk bookmark ribbon */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-3.5 h-20 z-10 shadow-md"
                style={{
                  background: 'linear-gradient(180deg, #9F1D24 0%, #731016 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
                }}
              />

              {/* Two-Page Spread Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 min-h-[420px] sm:min-h-[470px]">
                {/* Left Page: Literature Quote & Memories */}
                <div className="relative p-6 sm:p-10 md:pr-12 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#D8C9B0]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#7D6650] pb-3 border-b border-[#DFD1BA]">
                      <span>{currentSpread.leftTitle}</span>
                      <span className="tabular-nums">{currentSpread.leftPageNum}</span>
                    </div>

                    <blockquote className="mt-6 sm:mt-8 font-serif italic text-xl sm:text-2xl text-[#6A1B21] leading-snug">
                      {currentSpread.leftQuote}
                    </blockquote>

                    <p className="mt-5 font-serif text-[15px] sm:text-base leading-[1.85] text-[#2F241B]">
                      {currentSpread.leftBody}
                    </p>
                  </div>

                  {/* Direct click on left bottom corner to turn back */}
                  <div className="pt-5 mt-4 border-t border-[#E6DAC6] flex items-center justify-between text-xs text-[#7D6650] font-serif">
                    {spreadIndex > 0 && !isBurningPhase ? (
                      <button
                        type="button"
                        onClick={turnPrevPage}
                        className="italic hover:text-[#6A1B21] transition-colors cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-800 rounded"
                      >
                        ← Lật về trang trước
                      </button>
                    ) : (
                      <span className="italic">Trang văn 9A2</span>
                    )}
                    <span className="tabular-nums">
                      {spreadIndex + 1}/{BOOK_SPREADS.length}
                    </span>
                  </div>
                </div>

                {/* Right Page: Interactive Ngữ Văn Mini-Game directly on parchment */}
                <div className="relative p-6 sm:p-10 md:pl-12 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#7D6650] pb-3 border-b border-[#DFD1BA]">
                      <span>{currentSpread.rightTitle}</span>
                      <span className="tabular-nums">{currentSpread.rightPageNum}</span>
                    </div>

                    <p className="mt-5 text-xs uppercase tracking-[0.12em] text-[#8A6D53] font-medium">
                      {currentSpread.quiz.prompt}
                    </p>

                    {/* Literary Sentence with Interactive Ink Blank */}
                    <div className="mt-4 p-4 rounded border border-[#DECFAF] bg-[#FAF4E8]/70 font-serif text-base sm:text-lg leading-[1.85] text-[#231911] whitespace-pre-line">
                      {currentSpread.quiz.sentenceBefore}
                      <span
                        className={`inline-block min-w-[88px] px-2 mx-0.5 text-center border-b-2 transition-all duration-300 ${
                          isSolved
                            ? 'border-[#8E1E24] text-[#8E1E24] font-bold'
                            : 'border-[#A68E72] text-[#9C8469]'
                        }`}
                      >
                        {isSolved ? currentSpread.quiz.correctAnswer : '______'}
                      </span>
                      {currentSpread.quiz.sentenceAfter}
                    </div>

                    {/* 2x2 Parchment Word Choices */}
                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      {currentSpread.quiz.options.map((opt) => {
                        const isCorrectChosen =
                          isSolved && opt === currentSpread.quiz.correctAnswer;
                        const isWrong = wrongOption === opt;
                        return (
                          <motion.button
                            key={opt}
                            type="button"
                            disabled={isSolved || isBurningPhase}
                            onClick={() => handleSelectOption(opt)}
                            animate={isWrong ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
                            transition={{ duration: 0.35 }}
                            className={`px-3 py-2.5 min-h-[42px] rounded border font-serif text-sm sm:text-[15px] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-800 ${
                              isCorrectChosen
                                ? 'bg-[#8E1E24] border-[#8E1E24] text-amber-50 font-semibold shadow-sm'
                                : isWrong
                                ? 'bg-red-900/15 border-red-800/50 text-red-900'
                                : isSolved
                                ? 'bg-[#EFE5D2]/40 border-[#DDD0B8] text-[#8C7A66] opacity-55 cursor-default'
                                : 'bg-[#F8F1E3] hover:bg-[#EFE2CA] border-[#CBB898] hover:border-[#8E1E24]/60 text-[#2B2017] shadow-[0_2px_6px_rgba(60,40,20,0.06)]'
                            }`}
                          >
                            {opt}
                          </motion.button>
                        );
                      })}
                    </div>

                    {/* Gentle hint if user misses */}
                    <AnimatePresence>
                      {showHint && !isSolved && (
                        <motion.p
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-3 text-xs italic font-serif text-[#7A3B2E]"
                        >
                          Gợi ý: {currentSpread.quiz.hint}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Curled Interactive Page Corner when solved */}
                  <div className="pt-5 mt-4 border-t border-[#E6DAC6] flex items-center justify-between text-xs font-serif">
                    <span className="italic text-[#7D6650]">
                      {isSolved
                        ? isFinalSpread
                          ? 'Ngọn lửa tri ân đã được thắp...'
                          : 'Đang lật sang trang mới...'
                        : 'Chọn từ đúng trên trang giấy'}
                    </span>

                    {isSolved && !isFinalSpread && !isBurningPhase && (
                      <button
                        type="button"
                        onClick={turnNextPage}
                        className="italic font-semibold text-[#6A1B21] hover:underline cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-800 rounded"
                      >
                        Lật trang →
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 3D Animated Turning Page Sheet Overlay */}
              <AnimatePresence>
                {flipping && (
                  <motion.div
                    key={`flip-${spreadIndex}`}
                    initial={{ rotateY: 0 }}
                    animate={{ rotateY: -180 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.45, 0.05, 0.55, 0.95] }}
                    style={{ transformOrigin: 'left center' }}
                    className="hidden md:block absolute top-0 right-0 w-1/2 h-full z-20 preserve-3d pointer-events-none"
                  >
                    <div className="absolute inset-0 parchment-surface paper-grain border-l border-[#D8C9B0] shadow-[-12px_0_30px_rgba(0,0,0,0.22)] backface-hidden" />
                    <div
                      className="absolute inset-0 parchment-surface paper-grain border-r border-[#D8C9B0] shadow-[12px_0_30px_rgba(0,0,0,0.22)] backface-hidden"
                      style={{ transform: 'rotateY(180deg)' }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Glowing Charred Edge Overlay synced to the jagged burn boundary */}
        {isBurningPhase && burnHolePath && (
          <svg
            viewBox="0 0 1000 620"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-20"
          >
            <defs>
              <filter id="ember-edge-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Outer scorched brown char rim */}
            <path
              d={burnHolePath}
              fill="none"
              stroke="rgba(34, 16, 8, 0.92)"
              strokeWidth="30"
              strokeLinejoin="round"
            />
            {/* Deep crimson-orange glowing coal ring */}
            <path
              d={burnHolePath}
              fill="none"
              stroke="rgba(234, 88, 12, 0.95)"
              strokeWidth="15"
              strokeLinejoin="round"
              filter="url(#ember-edge-glow)"
            />
            {/* Incandescent yellow-white hot paper fiber line */}
            <path
              d={burnHolePath}
              fill="none"
              stroke="rgba(254, 240, 138, 0.96)"
              strokeWidth="4.5"
              strokeLinejoin="round"
              filter="url(#ember-edge-glow)"
            />
          </svg>
        )}
      </div>
    </section>
  );
}
