import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function ImageModal({ image, onClose }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-12 cursor-pointer"
      onClick={onClose}
    >
      {/* Blurred Backdrop */}
      <div className="absolute inset-0 bg-[#0f111a]/80 backdrop-blur-xl" />

      {/* Content */}
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center justify-center z-10 cursor-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        
        <img
          src={image.url}
          alt={image.description}
          className="w-full h-full object-contain rounded-xl max-h-[85vh] shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10"
        />
        {image.description && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="absolute bottom-6 left-1/2 transform -translate-x-1/2 glass-panel px-6 py-2 rounded-full"
          >
            <p className="text-white/90 text-sm">{image.description}</p>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
