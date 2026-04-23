import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function BackgroundEffects() {
  const [elements, setElements] = useState([]);

  useEffect(() => {
    // Create random hearts and sparkles
    const newElements = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      type: Math.random() > 0.3 ? 'heart' : 'sparkle',
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 20 + 10,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
    }));
    setElements(newElements);
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden flex justify-center items-center">
      {/* Moving gradients */}
      <motion.div 
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[800px] h-[800px] bg-radial-glow mt-[-20%] mix-blend-screen rounded-full" 
      />
      
      <motion.div 
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2],
          x: [0, 100, 0],
          y: [0, -50, 0]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(244,143,177,0.15)_0%,transparent_70%)] bottom-0 right-0 mix-blend-screen rounded-full" 
      />

      {/* Floating Elements */}
      {elements.map((el) => (
        <motion.div
          key={el.id}
          className="absolute"
          style={{
            left: `${el.x}vw`,
            bottom: `-10vh`, // Start below the screen
          }}
          animate={{
            y: [`0vh`, `-120vh`], // Float up
            x: [0, Math.random() * 100 - 50, 0], // Drift left/right
            rotate: [0, 360],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: el.duration,
            repeat: Infinity,
            delay: el.delay,
            ease: "linear",
          }}
        >
          {el.type === 'heart' ? (
            <Heart 
              size={el.size} 
              className="text-twilight-400 opacity-30 drop-shadow-[0_0_8px_rgba(244,143,177,0.5)]" 
              fill="rgba(244,143,177,0.2)"
            />
          ) : (
            <Sparkles 
              size={el.size * 0.8} 
              className="text-white opacity-40 drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" 
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}
