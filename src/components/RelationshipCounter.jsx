import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { differenceInDays, differenceInHours, differenceInMinutes } from 'date-fns';

// Default mock start date. In reality, this would be set by the user (e.g. 1 year ago)
const START_DATE = new Date('2021-11-27T00:00:00');

export default function RelationshipCounter() {
  const [timePassed, setTimePassed] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const days = differenceInDays(now, START_DATE);
      // Remainder hours and minutes
      const totalHours = differenceInHours(now, START_DATE);
      const totalMinutes = differenceInMinutes(now, START_DATE);
      
      const hours = totalHours % 24;
      const minutes = totalMinutes % 60;
      
      setTimePassed({ days, hours, minutes });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1 }}
      className="glass-panel p-6 rounded-2xl flex flex-col items-center gap-4 border-t border-t-white/10 mx-auto max-w-sm w-full"
    >
      <h3 className="text-twilight-400 font-romantic tracking-wider text-sm uppercase">Time Since We Started</h3>
      
      <div className="flex gap-4 sm:gap-6 text-center items-center justify-center">
        <div className="flex flex-col items-center">
          <span className="text-3xl sm:text-4xl font-light text-white text-glow">{timePassed.days}</span>
          <span className="text-[10px] sm:text-xs text-twilight-400 mt-1 uppercase tracking-widest">Days</span>
        </div>
        <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-twilight-400/50 mb-4 animate-pulse fill-twilight-400/20" />
        <div className="flex flex-col items-center">
          <span className="text-3xl sm:text-4xl font-light text-white text-glow">{timePassed.hours}</span>
          <span className="text-[10px] sm:text-xs text-twilight-400 mt-1 uppercase tracking-widest">Hours</span>
        </div>
        <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-twilight-400/50 mb-4 animate-pulse fill-twilight-400/20" />
        <div className="flex flex-col items-center">
          <span className="text-3xl sm:text-4xl font-light text-white text-glow">{timePassed.minutes}</span>
          <span className="text-[10px] sm:text-xs text-twilight-400 mt-1 uppercase tracking-widest">Mins</span>
        </div>
      </div>
    </motion.div>
  );
}
