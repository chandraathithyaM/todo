// ============================================================
// AppShell — Main Layout Wrapper
// ============================================================

import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import BottomNav from './BottomNav';
import InstallPrompt from '../UI/InstallPrompt';

interface AppShellProps {
  children: React.ReactNode;
}

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

const pageTransition = {
  type: 'tween' as const,
  ease: 'easeInOut' as any,
  duration: 0.2,
};

export default function AppShell({ children }: AppShellProps) {
  const location = useLocation();

  return (
    <div className="relative min-h-screen max-w-lg mx-auto">
      <main className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={pageTransition}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav />
      <InstallPrompt />
    </div>
  );
}
