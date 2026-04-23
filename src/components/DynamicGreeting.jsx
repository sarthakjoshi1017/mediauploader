import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function DynamicGreeting() {
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    
    if (hour >= 5 && hour < 12) {
      setGreeting("Good morning ❤️");
    } else if (hour >= 22 || hour < 5) {
      setGreeting("Go sleep, idiot 😴");
    } else {
      setGreeting("Right now, I’m probably thinking about you.");
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, delay: 0.5 }}
      className="glass-panel px-6 py-3 rounded-full inline-block backdrop-blur-md border-white/5 shadow-lg"
    >
      <p className="text-sm md:text-base font-medium text-twilight-200 tracking-wide text-glow">
        {greeting}
      </p>
    </motion.div>
  );
}
