import React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ChevronRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../SiteContentContext';
import { SafeImage } from './SafeImage';
import { Editable } from '../AdminContext';

export default function Hero() {
  const { content } = useSiteContent();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);

  const bgImage = content['hero_bg'] || "https://picsum.photos/seed/desert-4l/1920/1080";
  const heroTitle = content['hero_title'] || "EXPÉDITION SILVER ONE";
  const heroSubtitle = content['hero_subtitle'] || "L'excellence technique et l'innovation digitale au service de l'action solidaire. Une odyssée humaine de 6000 kilomètres à travers le désert marocain.";

  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-dark-gray">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <Editable contentKey="hero_bg" label="Image de fond Hero" type="image" className="w-full h-full">
          <motion.div style={{ y }} className="absolute inset-0 w-full h-[120%] top-[-10%]">
            <SafeImage 
              src={bgImage} 
              alt="Desert Landscape" 
              className="w-full h-full object-cover opacity-60 grayscale-[0.2]"
              fetchPriority="high"
              loading="eager"
            />
          </motion.div>
        </Editable>
        <div className="absolute inset-0 bg-gradient-to-t from-dark-gray via-dark-gray/40 to-transparent"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center space-x-4 mb-8">
              <span className="h-px w-16 bg-gold"></span>
              <span className="text-gold font-bold tracking-[0.4em] text-[10px] uppercase">
                Édition 2027 • 17-28 Février
              </span>
            </div>
            
            <Editable contentKey="hero_title" label="Titre Hero" type="text">
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[0.9] mb-8 tracking-tight uppercase">
                {heroTitle.split(' ').map((word, i) => (
                  <React.Fragment key={i}>
                    <span className={word === 'SILVER' || word === 'ONE' ? "text-gold font-serif italic font-medium" : "text-white"}>
                      {word}
                    </span>
                    {i === 0 && <br />}
                    {' '}
                  </React.Fragment>
                ))}
              </h1>
            </Editable>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-end">
              <Editable contentKey="hero_subtitle" label="Sous-titre Hero" type="textarea">
                <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-xl font-medium">
                  {heroSubtitle}
                </p>
              </Editable>

              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <button 
                  onClick={() => window.scrollTo({ top: window.innerHeight - 100, behavior: 'smooth' })}
                  className="group relative inline-flex items-center justify-center px-8 py-4 bg-gold text-dark-gray font-bold rounded-full hover:bg-white transition-all"
                >
                  <span className="flex items-center uppercase text-xs tracking-widest">
                    Lancer l'aventure
                    <ChevronRight className="ml-2 group-hover:translate-x-2 transition-transform" size={18} />
                  </span>
                </button>
                <Link 
                  to="/live" 
                  className="group relative inline-flex items-center justify-center px-8 py-4 border-2 border-white/30 text-white font-bold rounded-full hover:bg-white hover:text-dark-gray transition-all"
                >
                  <span className="uppercase text-xs tracking-widest">
                    Suivre le direct
                  </span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Floating Badge */}
      <motion.div 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="hidden lg:block absolute right-[-100px] top-1/2 -translate-y-1/2 rotate-90"
      >
        <span className="text-[180px] font-bold text-white/5 select-none whitespace-nowrap tracking-tighter">
          BIARRITZ • MARRAKECH • 6000 KM
        </span>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
      >
        <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.4em] mb-4">Explorer</span>
        <div className="w-px h-16 bg-gradient-to-b from-gold to-transparent"></div>
      </motion.div>
    </section>
  );
}
