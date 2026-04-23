import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function LandingIntro({ onComplete }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate soft floating particles
    const newParticles = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 3 + 2,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 1.2 } }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-twilight-950"
    >
      {/* Floating particles background */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-twilight-400"
          style={{
            left: `${p.x}vw`,
            top: `${p.y}vh`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: 0.15,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.1, 0.4, 0.1],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="text-center flex flex-col items-center gap-6 glass-panel p-10 rounded-3xl relative z-10 w-[90%] max-w-md mx-auto border border-twilight-400/20 shadow-[0_0_30px_rgba(244,143,177,0.15)]">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart className="w-16 h-16 text-twilight-400 drop-shadow-[0_0_20px_rgba(244,143,177,0.6)] mb-6 fill-twilight-400/50" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 1.2 }}
            className="text-4xl md:text-5xl font-romantic font-medium text-glow text-white mb-2"
          >
            Hi, Chunnu.
          </motion.h1>
          
          <motion.p
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.5, duration: 1.2 }}
            className="text-twilight-400 text-lg mb-8"
          >
            A space just for us.
          </motion.p>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3, duration: 1 }}
          whileHover={{ scale: 1.05, backgroundColor: 'rgba(244, 143, 177, 0.2)', boxShadow: '0 0 15px rgba(244, 143, 177, 0.4)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onComplete}
          className="px-8 py-3 rounded-full border border-twilight-400/50 text-white font-medium tracking-wide transition-all duration-300"
        >
          Enter Our Space
        </motion.button>
      </div>
    </motion.div>
  );
}
