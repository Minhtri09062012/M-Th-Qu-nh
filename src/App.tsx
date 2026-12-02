/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { FireCanvas, type FireIntensity } from './components/FireCanvas';
import { WaxEnvelopeStage } from './components/WaxEnvelopeStage';
import { LiteratureBookStage } from './components/LiteratureBookStage';
import { TributeCardStage } from './components/TributeCardStage';
import { soundEngine } from './utils/soundEffects';

type Stage = 'envelope' | 'book' | 'burning' | 'card';

export default function App() {
  const [stage, setStage] = useState<Stage>('envelope');
  const [fireIntensity, setFireIntensity] = useState<FireIntensity>('idle');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sessionKey, setSessionKey] = useState(0);

  const toggleSound = () => {
    const next = !soundEnabled;
    soundEngine.enabled = next;
    setSoundEnabled(next);
  };

  const handleRestart = useCallback(() => {
    setFireIntensity('idle');
    setSessionKey((k) => k + 1);
    setStage('envelope');
  }, []);

  const handleBookOpened = useCallback(() => {
    setFireIntensity('idle');
    setStage('book');
  }, []);

  const handleTriggerBurn = useCallback(() => {
    setFireIntensity('burning');
    setStage('burning');
  }, []);

  const handleBurnComplete = useCallback(() => {
    setFireIntensity('embers');
    setStage('card');
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#120E0C] text-[#F5EFE6] overflow-hidden">
      {/* Atmospheric warm desk vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(72, 42, 24, 0.34) 0%, rgba(24, 16, 12, 0.72) 60%, rgba(12, 9, 8, 0.96) 100%)',
        }}
      />

      {/* Global Canvas Fire & Ember Engine */}
      <FireCanvas intensity={fireIntensity} />

      {/* Minimal discreet corner icons (sound & replay) */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        {stage !== 'envelope' && (
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Mở lại từ đầu"
            title="Mở lại từ đầu"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-stone-900/50 hover:bg-stone-800/80 border border-stone-700/50 text-stone-300 opacity-50 hover:opacity-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-stone-900/50 hover:bg-stone-800/80 border border-stone-700/50 text-stone-300 opacity-50 hover:opacity-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-amber-300" />
          ) : (
            <VolumeX className="w-4 h-4 text-stone-400" />
          )}
        </button>
      </div>

      {/* Main Centered Stage */}
      <main className="relative z-20 w-full py-6">
        <AnimatePresence mode="wait">
          {stage === 'envelope' && (
            <motion.div
              key={`envelope-${sessionKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.35 } }}
              className="w-full"
            >
              <WaxEnvelopeStage onOpened={handleBookOpened} />
            </motion.div>
          )}

          {(stage === 'book' || stage === 'burning') && (
            <motion.div
              key={`book-${sessionKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.45 } }}
              className="w-full"
            >
              <LiteratureBookStage
                isBurningPhase={stage === 'burning'}
                onFireIntensityChange={setFireIntensity}
                onTriggerBurn={handleTriggerBurn}
                onBurnComplete={handleBurnComplete}
              />
            </motion.div>
          )}

          {stage === 'card' && (
            <motion.div
              key={`card-${sessionKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.35 } }}
              className="w-full"
            >
              <TributeCardStage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
