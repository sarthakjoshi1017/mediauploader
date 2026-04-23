import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote } from 'lucide-react';

const quotes = [
  "You're my favorite place to go to when my mind searches for peace.",
  "I look at you and see the rest of my life in front of my eyes.",
  "I didn't plan on falling in love with you, and it was the happiest accident of my life.",
  "You are the poem I never knew how to write, and this life is the story I always wanted to tell.",
  "Every time I think of you, I have to remind myself that I'm not dreaming.",
  "You feel like home.",
];

export default function FloatingQuotes() {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    // Select a random quote on mount
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto my-6 px-4 md:px-0">
      <AnimatePresence>
        {quote && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, delay: 0.5 }}
            className="flex gap-3 text-twilight-400 opacity-90 glass-panel p-4 md:p-6 rounded-2xl md:rounded-3xl border-white/5 shadow-[0_0_15px_rgba(255,182,193,0.05)] justify-center"
          >
            <Quote className="w-6 h-6 shrink-0 opacity-40 mt-1 text-twilight-400" />
            <p className="text-lg italic font-romantic leading-relaxed tracking-wide shadow-none text-center">
              "{quote}"
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
