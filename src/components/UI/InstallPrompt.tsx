// ============================================================
// InstallPrompt — PWA Install Banner
// ============================================================

import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useInstallPrompt } from '../../hooks/useInstallPrompt';

export default function InstallPrompt() {
  const { canInstall, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(false);

  const isInstallable = canInstall && !dismissed;
  const install = promptInstall;
  const dismiss = () => setDismissed(true);

  return (
    <AnimatePresence>
      {isInstallable && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-20 left-4 right-4 z-50 glass-strong rounded-2xl p-4 shadow-2xl shadow-indigo-500/10"
        >
          <button
            id="install-dismiss-btn"
            onClick={dismiss}
            className="absolute top-3 right-3 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            aria-label="Dismiss install prompt"
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>

          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Install StudyFlow
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Add to home screen for the best experience
              </p>
            </div>

            <button
              id="install-app-btn"
              onClick={install}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium hover:from-indigo-600 hover:to-purple-700 transition-all shrink-0"
            >
              <Download className="w-4 h-4" />
              Install
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
