import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Heart } from 'lucide-react';

export default function AuthScreen({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === '2711') {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
      setPassword('');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f111a]"
    >
      <div className="absolute w-[800px] h-[800px] bg-radial-glow mt-[-20%] opacity-40 mix-blend-screen pointer-events-none" />
      
      <div className="glass-panel p-8 rounded-3xl relative z-10 w-[90%] max-w-sm mx-auto flex flex-col items-center">
        <motion.div 
          animate={{ y: [0, -8, 0], scale: [1, 1.1, 1] }} 
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-20 h-20 rounded-full bg-twilight-400/10 border border-twilight-400/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(244,143,177,0.2)]"
        >
          <Heart className="w-10 h-10 text-twilight-400 fill-twilight-400/50 drop-shadow-md" />
        </motion.div>
        
        <h2 className="text-2xl font-romantic text-white mb-2 text-glow">Private Space</h2>
        <p className="text-twilight-400 text-sm mb-6 text-center">Please enter the passcode to enter.</p>
        
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full bg-twilight-950/50 border ${error ? 'border-red-400/50' : 'border-twilight-400/30'} rounded-2xl px-4 py-4 text-center text-white tracking-[0.5em] focus:outline-none focus:border-twilight-400 focus:bg-twilight-950/80 transition-all text-xl shadow-inner`}
            placeholder="••••"
            maxLength={4}
          />
          
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-xs text-center">Incorrect password.</motion.p>}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-3 rounded-xl bg-white/10 text-white font-medium border border-white/10 hover:bg-white/20 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.05)]"
          >
            Unlock
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}
