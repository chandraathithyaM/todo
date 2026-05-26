// ============================================================
// FocusMode — Distraction-Free Full-Screen Overlay
// ============================================================

import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import PomodoroTimer from './PomodoroTimer';
import { getRandomQuote } from '../../utils/quotes';
import { useState } from 'react';

interface FocusModeProps {
  isActive: boolean;
  onExit: () => void;
}

export default function FocusMode({ isActive, onExit }: FocusModeProps) {
  const [quote] = useState(getRandomQuote);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 px-4"
        >
          {/* Exit button */}
          <motion.button
            id="focus-mode-exit"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={onExit}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Exit focus mode"
          >
            <X className="w-5 h-5 text-white/70" />
          </motion.button>

          {/* Focus label */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2 mb-10"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-medium text-white/60 uppercase tracking-widest">
              Focus Mode
            </span>
          </motion.div>

          {/* Timer */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring', damping: 20 }}
          >
            <PomodoroTimer />
          </motion.div>

          {/* Quote */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-12 left-6 right-6 text-center"
          >
            <p className="text-sm text-white/40 italic leading-relaxed">
              &ldquo;{quote.text}&rdquo;
            </p>
            <p className="text-xs text-white/25 mt-1.5">— {quote.author}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
