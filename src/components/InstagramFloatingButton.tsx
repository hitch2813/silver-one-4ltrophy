import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Instagram } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';

export default function InstagramFloatingButton() {
  const { content } = useSiteContent();
  const instagramUrl = content['instagram_url'] || "https://www.instagram.com/silverone_4ltrophy/";
  const [isMapActive, setIsMapActive] = useState(false);

  useEffect(() => {
    const handleMapActive = (e: any) => setIsMapActive(e.detail);
    window.addEventListener('map-active', handleMapActive);
    return () => window.removeEventListener('map-active', handleMapActive);
  }, []);

  return (
    <motion.a
      href={instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: isMapActive ? 0 : 1, 
        opacity: isMapActive ? 0 : 1 
      }}
      whileHover={{ scale: 1.1, rotate: 5 }}
      whileTap={{ scale: 0.9 }}
      className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-[100] w-14 h-14 md:w-16 md:h-16 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white rounded-full flex items-center justify-center shadow-2xl group overflow-hidden"
      title="Suivez-nous sur Instagram"
    >
      <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Instagram size={28} className="relative z-10 md:w-8 md:h-8" />
      
      {/* Tooltip for desktop */}
      <div className="absolute right-full mr-4 px-4 py-2 bg-dark-gray text-white text-[10px] font-black uppercase tracking-widest whitespace-nowrap rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden md:block">
        <span className="block">Suivez l'aventure !</span>
      </div>
    </motion.a>
  );
}
