/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import {
  PeachBlossomCanvas,
  type BlossomMode,
  type FireRingState,
} from './components/PeachBlossomCanvas';
import { WaxEnvelopeStage } from './components/WaxEnvelopeStage';
import { BlossomPoetryStage } from './components/BlossomPoetryStage';
import { TributeCardStage } from './components/TributeCardStage';
import { soundEngine } from './utils/soundEffects';

type Stage = 'envelope' | 'poetry' | 'card';

export default function App() {
  const [stage, setStage] = useState<Stage>('envelope');
  const [blossomMode, setBlossomMode] = useState<BlossomMode>('idle');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sessionKey, setSessionKey] = useState(0);

  const fireRingRef = useRef<FireRingState>({
    active: false,
    cx: 0,
    cy: 0,
    radiusPx: 0,
  });

  const toggleSound = () => {
    const next = !soundEnabled;
    soundEngine.enabled = next;
    setSoundEnabled(next);
  };

  const handleRestart = useCallback(() => {
    fireRingRef.current.active = false;
    setBlossomMode('idle');
    setSessionKey((k) => k + 1);
    setStage('envelope');
  }, []);

  const handleBlossomBurst = useCallback(() => {
    setBlossomMode('burst');
  }, []);

  const handleEnvelopeOpened = useCallback(() => {
    setBlossomMode('stream');
    setStage('poetry');
  }, []);

  const handlePoetryComplete = useCallback(() => {
    setBlossomMode('ambient');
    setStage('card');
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#140D10] text-[#F5EFE6] overflow-hidden">
      {/* Atmospheric warm rose-amber evening vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 82% 68% at 50% 48%, rgba(84, 38, 52, 0.34) 0%, rgba(28, 15, 20, 0.76) 60%, rgba(14, 9, 11, 0.97) 100%)',
        }}
      />

      {/* Global Canvas Peach Blossom & Fire Ring Engine */}
      <PeachBlossomCanvas mode={blossomMode} fireRingRef={fireRingRef} />

      {/* Minimal discreet corner icons (sound & replay) */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        {stage !== 'envelope' && (
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Mở lại từ đầu"
            title="Mở lại từ đầu"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-stone-900/50 hover:bg-stone-800/80 border border-stone-700/50 text-stone-300 opacity-50 hover:opacity-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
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
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-stone-900/50 hover:bg-stone-800/80 border border-stone-700/50 text-stone-300 opacity-50 hover:opacity-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-rose-200" />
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
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
              className="w-full"
            >
              <WaxEnvelopeStage
                onBlossomBurst={handleBlossomBurst}
                onOpened={handleEnvelopeOpened}
              />
            </motion.div>
          )}

          {stage === 'poetry' && (
            <motion.div
              key={`poetry-${sessionKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
              className="w-full"
            >
              <BlossomPoetryStage onComplete={handlePoetryComplete} />
            </motion.div>
          )}

          {stage === 'card' && (
            <motion.div
              key={`card-${sessionKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              className="w-full"
            >
              <TributeCardStage fireRingRef={fireRingRef} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
