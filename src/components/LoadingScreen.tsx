import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface LoadingScreenProps {
  brandName: string;
  greeting: string;
  tagline: string;
}

export function LoadingScreen({ brandName, greeting, tagline }: LoadingScreenProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 950);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          onClick={() => setVisible(false)}
          role="status"
          aria-label="Entering Swastik's Skyverse"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040712] px-6 text-center cursor-pointer"
        >
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm text-sky-400 tracking-wide mb-3"
          >
            {greeting}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white"
          >
            {brandName}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mt-3 text-sm text-slate-400 max-w-md"
          >
            {tagline}
          </motion.p>
          <div className="mt-8 h-[2px] w-48 overflow-hidden rounded-full bg-slate-800/80">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-300"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
