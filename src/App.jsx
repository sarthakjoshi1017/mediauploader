import { useState } from 'react';
import LandingIntro from './components/LandingIntro';
import DynamicGreeting from './components/DynamicGreeting';
import FloatingQuotes from './components/FloatingQuotes';
import RelationshipCounter from './components/RelationshipCounter';
import MusicPlayer from './components/MusicPlayer';
import PhotoGallery from './components/PhotoGallery';
import Diary from './components/Diary';
import AuthScreen from './components/AuthScreen';
import BackgroundEffects from './components/BackgroundEffects';
import { AnimatePresence, motion } from 'framer-motion';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  if (!isAuthenticated) {
    return (
      <AnimatePresence mode="wait">
        <AuthScreen key="auth" onLogin={() => setIsAuthenticated(true)} />
      </AnimatePresence>
    );
  }

  return (
    <div className="relative min-h-screen bg-twilight-950 text-twilight-200 font-sans selection:bg-twilight-800 selection:text-white">
      <BackgroundEffects />

      <AnimatePresence mode="wait">
        {showIntro ? (
          <LandingIntro key="intro" onComplete={() => setShowIntro(false)} />
        ) : (
          <motion.div 
            key="main-app" 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="relative z-10 p-4 sm:p-6 md:p-8 min-h-screen flex flex-col"
          >
            <header className="flex flex-col items-center md:flex-row md:justify-between md:items-start mb-8 md:mb-10 text-center md:text-left">
              <div className="flex flex-col items-center md:items-start">
                <h1 className="text-3xl md:text-2xl font-romantic font-semibold tracking-wide flex items-center justify-center md:justify-start gap-2 text-white text-glow mb-2">
                  Our Space <span className="text-xl md:text-sm">✨</span>
                </h1>
                <DynamicGreeting />
              </div>
            </header>
            
            <main className="flex-1 flex flex-col items-center">
              <RelationshipCounter />
              <PhotoGallery />
              <Diary />
            </main>

            <FloatingQuotes />
            <MusicPlayer />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
