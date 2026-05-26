// ============================================================
// MotivationalQuote — Displays Daily Quote
// ============================================================

import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { getDailyQuote } from '../../utils/quotes';

interface MotivationalQuoteProps {
  className?: string;
}

export default function MotivationalQuote({ className = '' }: MotivationalQuoteProps) {
  const quote = getDailyQuote();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className={`glass rounded-2xl p-5 ${className}`}
    >
      <div className="flex gap-3">
        <Quote className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 italic">
            &ldquo;{quote.text}&rdquo;
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
            — {quote.author}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
