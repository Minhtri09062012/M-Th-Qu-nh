import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { TRIBUTE_CARD_IMAGE } from '../data/tributeContent';
import { soundEngine } from '../utils/soundEffects';

export function TributeCardStage() {
  const [imageError, setImageError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    soundEngine.playCardReveal();
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <section
      aria-label="Tấm thiệp tri ân Cô Mã Thị Quỳnh"
      className="relative flex items-center justify-center w-full max-w-5xl mx-auto px-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[960px]"
      >
        {/* Warm golden ambient halo behind the emerging card */}
        <div
          aria-hidden="true"
          className="absolute -inset-8 rounded-2xl bg-amber-500/18 blur-3xl pointer-events-none"
        />

        <div className="relative rounded-xl overflow-hidden bg-[#1D1612] border border-amber-200/25 shadow-[0_36px_100px_rgba(0,0,0,0.85)]">
          {!imageError ? (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Phóng to tấm thiệp tri ân"
              className="block w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <img
                src={TRIBUTE_CARD_IMAGE}
                alt="Tấm thiệp tri ân Cô Mã Thị Quỳnh của tập thể lớp 9A2"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-auto block object-contain"
              />
            </button>
          ) : (
            <div className="p-10 parchment-surface text-[#231912] text-center font-serif text-lg">
              Tấm thiệp tri ân Cô Mã Thị Quỳnh · Lớp 9A2
            </div>
          )}
        </div>
      </motion.div>

      {/* Optional Lightbox on direct card click */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Tấm thiệp tri ân"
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
              src={TRIBUTE_CARD_IMAGE}
              alt="Tấm thiệp tri ân Cô Mã Thị Quỳnh của tập thể lớp 9A2"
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
