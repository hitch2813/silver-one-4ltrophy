import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft } from 'lucide-react';

export default function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [isMapActive, setIsMapActive] = useState(false);

  useEffect(() => {
    const handleMapActive = (e: any) => setIsMapActive(e.detail);
    window.addEventListener('map-active', handleMapActive);
    return () => window.removeEventListener('map-active', handleMapActive);
  }, []);

  return (
    <AnimatePresence>
      {!isHome && !isMapActive && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          whileHover={{ width: 'auto' }}
          onClick={() => navigate(-1)}
          className="fixed top-24 left-4 md:left-8 z-40 group flex items-center bg-white/90 backdrop-blur-lg border border-gold/30 h-12 px-4 rounded-full shadow-2xl hover:bg-gold transition-all duration-500 overflow-hidden"
        >
          <div className="flex items-center">
            <ArrowLeft size={20} className="text-gold group-hover:text-dark-gray transition-colors shrink-0" />
            <motion.span 
              initial={{ width: 0, opacity: 0, marginLeft: 0 }}
              whileHover={{ width: 'auto', opacity: 1, marginLeft: 12 }}
              className="text-[10px] font-black text-dark-gray uppercase tracking-[0.2em] whitespace-nowrap"
            >
              Retour
            </motion.span>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
