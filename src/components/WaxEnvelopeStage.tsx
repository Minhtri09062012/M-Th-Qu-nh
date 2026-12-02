import { useState } from 'react';
import { motion } from 'motion/react';
import { soundEngine } from '../utils/soundEffects';

interface WaxEnvelopeStageProps {
  onOpened: () => void;
}

export function WaxEnvelopeStage({ onOpened }: WaxEnvelopeStageProps) {
  const [phase, setPhase] = useState<'sealed' | 'cracking' | 'opening' | 'emerging'>('sealed');

  const handleOpen = () => {
    if (phase !== 'sealed') return;
    soundEngine.playWaxBreak();
    setPhase('cracking');

    setTimeout(() => {
      soundEngine.playEnvelopeOpen();
      setPhase('opening');
    }, 420);

    setTimeout(() => {
      setPhase('emerging');
    }, 1080);

    setTimeout(() => {
      onOpened();
    }, 1820);
  };

  const isSealBroken = phase !== 'sealed';
  const isFlapOpen = phase === 'opening' || phase === 'emerging';
  const isBookEmerging = phase === 'emerging';

  return (
    <section
      aria-label="Phong thư niêm phong sáp"
      className="relative flex items-center justify-center w-full mx-auto px-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative perspective-2000 select-none"
      >
        {/* Warm ambient glow beneath envelope */}
        <div
          aria-hidden="true"
          className="absolute -inset-12 rounded-full bg-amber-500/12 blur-3xl pointer-events-none"
        />

        <div
          role="button"
          tabIndex={0}
          onClick={handleOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpen();
            }
          }}
          aria-label="Chạm vào con dấu sáp để mở phong thư"
          className={`group relative w-[min(92vw,560px)] h-[340px] sm:h-[380px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-md transition-transform duration-300 ${
            phase === 'sealed' ? 'hover:-translate-y-1.5' : ''
          }`}
        >
          {/* Envelope Body */}
          <div className="absolute inset-0 rounded-md bg-[#CBB896] shadow-[0_36px_80px_rgba(0,0,0,0.72)] overflow-visible">
            {/* Inner pocket lining */}
            <div
              className="absolute inset-1.5 rounded-sm opacity-90"
              style={{
                background:
                  'repeating-linear-gradient(135deg, #2d1b18 0px, #2d1b18 8px, #3b231e 8px, #3b231e 16px)',
              }}
            />

            {/* Literature Book emerging from inside the envelope */}
            <motion.div
              initial={false}
              animate={{
                y: isBookEmerging ? -135 : isFlapOpen ? -36 : 16,
                scale: isBookEmerging ? 1.05 : 0.94,
                opacity: isFlapOpen ? 1 : 0,
              }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-8 top-6 bottom-6 z-10 rounded-r-md rounded-l-sm shadow-2xl border border-amber-300/35 flex flex-col justify-between p-6"
              style={{
                background:
                  'linear-gradient(135deg, #5E1B20 0%, #3E1014 60%, #2B090C 100%)',
              }}
            >
              <div className="border border-amber-200/40 rounded-sm h-full p-4 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] uppercase tracking-[0.25em] text-amber-200/80 mb-2">
                  Sách Kỷ Niệm
                </span>
                <span className="font-serif text-2xl sm:text-3xl font-semibold text-amber-100">
                  Ngữ Văn 9A2
                </span>
                <span className="mt-2 h-px w-16 bg-amber-200/40" />
                <span className="mt-2 font-serif italic text-sm text-amber-100/80">
                  Cô Mã Thị Quỳnh
                </span>
              </div>
            </motion.div>

            {/* Left & Right Envelope Side Folds */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                background: 'linear-gradient(105deg, #DFCEB0 0%, #D2BE9B 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                background: 'linear-gradient(255deg, #DAC8A8 0%, #CBB792 100%)',
              }}
            />

            {/* Bottom Envelope Fold */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-20 pointer-events-none drop-shadow-[0_-4px_10px_rgba(0,0,0,0.16)]"
              style={{
                clipPath: 'polygon(0 100%, 50% 42%, 100% 100%)',
                background: 'linear-gradient(180deg, #E8DAC0 0%, #D7C4A2 100%)',
              }}
            />

            {/* Handwritten Addressing on Lower Fold */}
            <div className="absolute inset-x-0 bottom-5 z-20 flex flex-col items-center text-center pointer-events-none px-6">
              <p className="font-serif italic text-base sm:text-lg text-[#432F21]">
                Kính gửi: Cô Mã Thị Quỳnh
              </p>
              <p className="text-xs tracking-wide text-[#6A5240] mt-0.5">
                Tập thể lớp 9A2
              </p>
            </div>

            {/* Top Flap (Rotates open in 3D) */}
            <motion.div
              initial={false}
              animate={{ rotateX: isFlapOpen ? 180 : 0 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: 'top center',
                zIndex: isFlapOpen ? 5 : 30,
              }}
              className="absolute inset-x-0 top-0 h-[62%] preserve-3d pointer-events-none"
            >
              <div
                className="absolute inset-0 backface-hidden drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)]"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background:
                    'linear-gradient(180deg, #EFE3CD 0%, #DFCEAF 75%, #CEBA96 100%)',
                }}
              >
                <div
                  className="absolute inset-3 border-t border-amber-900/15"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 50% 96%)' }}
                />
              </div>
              <div
                className="absolute inset-0 backface-hidden"
                style={{
                  transform: 'rotateX(180deg)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background: 'linear-gradient(180deg, #C3AF8D 0%, #D9C8AA 100%)',
                }}
              />
            </motion.div>

            {/* Interactive Crimson Wax Seal Centerpiece */}
            <div
              className={`absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 z-40 transition-opacity duration-500 ${
                isFlapOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <div className="relative w-24 h-24 flex items-center justify-center">
                {/* Left broken half */}
                <motion.div
                  animate={
                    isSealBroken
                      ? { x: -18, y: 8, rotate: -24, opacity: 0 }
                      : { x: 0, y: 0, rotate: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ clipPath: 'inset(0 48% 0 0)' }}
                >
                  <WaxSealSVG />
                </motion.div>

                {/* Right broken half */}
                <motion.div
                  animate={
                    isSealBroken
                      ? { x: 18, y: 10, rotate: 24, opacity: 0 }
                      : { x: 0, y: 0, rotate: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ clipPath: 'inset(0 0 0 48%)' }}
                >
                  <WaxSealSVG />
                </motion.div>

                {phase === 'sealed' && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-amber-200/40 scale-95 group-hover:scale-115 group-hover:border-amber-200/80 transition-all duration-300"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function WaxSealSVG() {
  return (
    <svg
      viewBox="0 0 100 100"
      className="w-22 h-22 drop-shadow-[0_6px_14px_rgba(0,0,0,0.48)] transition-transform duration-300 group-hover:scale-105"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#D13B42" />
          <stop offset="50%" stopColor="#941820" />
          <stop offset="85%" stopColor="#650C12" />
          <stop offset="100%" stopColor="#46060A" />
        </radialGradient>
      </defs>
      <path
        d="M50,6 C62,5 72,11 81,17 C90,23 94,35 93,48 C92,60 89,73 80,82 C71,91 59,94 46,93 C33,92 21,88 14,78 C7,68 5,55 8,42 C11,29 18,17 29,11 C36,7 43,6 50,6 Z"
        fill="url(#waxGrad)"
      />
      <circle
        cx="50"
        cy="50"
        r="30"
        fill="none"
        stroke="#46060A"
        strokeWidth="2.5"
        opacity="0.7"
      />
      <circle
        cx="50"
        cy="50"
        r="28.5"
        fill="none"
        stroke="#E67A7F"
        strokeWidth="1"
        opacity="0.45"
      />
      <text
        x="50"
        y="55"
        textAnchor="middle"
        fill="#F4C7B8"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="700"
        fontSize="19"
        letterSpacing="1"
        opacity="0.94"
      >
        9A2
      </text>
    </svg>
  );
}
