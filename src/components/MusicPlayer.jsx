import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause } from 'lucide-react';

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    // Initialize audio object once
    audioRef.current = new Audio('/song.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = 0.5;

    // Optional: handle when song actually ends if not looping
    audioRef.current.addEventListener('ended', () => setIsPlaying(false));

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => {
        console.error("Audio playback failed:", e);
        alert("Could not play the song. Make sure 'song.mp3' exists in the public folder!");
      });
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:bottom-12 md:left-12 md:translate-x-0 z-40">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={togglePlay}
        className="glass-panel flex items-center gap-3 px-4 py-3 rounded-full hover:bg-white/5 transition-colors border border-white/5 shadow-[0_0_15px_rgba(45,43,69,0.5)]"
      >
        <div className="relative flex items-center justify-center">
          {isPlaying ? (
            <Pause className="w-4 h-4 text-white" />
          ) : (
            <Play className="w-4 h-4 text-white ml-0.5" />
          )}
          {isPlaying && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-2 border border-twilight-400/30 rounded-full"
            />
          )}
        </div>
        <span className="text-sm font-medium text-twilight-200 tracking-wide pr-1">
          {isPlaying ? "Playing our song..." : "Play our song 🎶"}
        </span>
      </motion.button>
    </div>
  );
}
