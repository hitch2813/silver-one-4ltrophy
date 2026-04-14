import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass, Heart, Users, MapPin, Calendar, Trophy, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import CountdownTimer from '../components/CountdownTimer';
import { useSiteContent } from '../SiteContentContext';
import { SafeImage } from '../components/SafeImage';
import { Editable } from '../AdminContext';
import { LazySection } from '../components/LazySection';

export default function Home() {
  const { content } = useSiteContent();
  const siteName = content['site_name'] || "Silver One";
  
  return (
    <div className="pt-0 bg-white">
      <Hero />
      
      <CountdownTimer />

      {/* Marquee Section */}
      <div className="py-12 bg-dark-gray overflow-hidden border-y border-gold/20">
        <div className="flex whitespace-nowrap animate-marquee">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center mx-8">
              <span className="text-4xl md:text-6xl font-black text-transparent stroke-gold stroke-1 uppercase tracking-tighter">
                {siteName}
              </span>
              <span className="mx-8 w-3 h-3 bg-gold rounded-full"></span>
              <span className="text-4xl md:text-6xl font-black text-gold uppercase tracking-tighter">
                4L Trophy 2027
              </span>
              <span className="mx-8 w-3 h-3 bg-gold rounded-full"></span>
            </div>
          ))}
        </div>
      </div>

      {/* Bento Grid Features */}
      <LazySection placeholderHeight="800px">
        <section className="py-32 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
              <div className="max-w-2xl">
                <motion.span 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  className="text-gold font-bold tracking-[0.4em] text-[10px] uppercase mb-4 block"
                >
                  L'Aventure 2027
                </motion.span>
                <h2 className="font-display text-5xl md:text-9xl font-black text-dark-gray mb-6 uppercase leading-[0.8] tracking-tighter transform -skew-x-6">
                  AU CŒUR DU <br />
                  <span className="text-gold italic">DÉSERT</span>
                </h2>
                <p className="text-dark-gray/60 text-xl leading-relaxed max-w-xl font-medium">
                  Une synergie entre passion automobile et engagement humanitaire, 
                  portée par une vision digitale moderne.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-4 md:gap-8 min-h-[800px]">
              {/* Aventure - Large Vertical */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="md:row-span-2 relative group overflow-hidden rounded-3xl shadow-2xl h-[400px] md:h-auto"
              >
                <Link to="/aventure" className="block h-full">
                  <Editable contentKey="home_aventure_bg" label="Image Carte Aventure" type="image" className="absolute inset-0">
                    <SafeImage 
                      src={content['home_aventure_bg'] || "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&q=80&w=800&h=1200"} 
                      alt="Adventure" 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  </Editable>
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-gray via-dark-gray/20 to-transparent opacity-90 pointer-events-none"></div>
                  <div className="absolute bottom-8 left-8 right-8 pointer-events-none">
                    <div className="w-14 h-14 bg-gold rounded-full flex items-center justify-center mb-6 shadow-lg">
                      <Compass className="text-dark-gray" size={28} />
                    </div>
                    <h3 className="text-3xl md:text-4xl font-black text-white mb-2 uppercase tracking-tighter">L'Aventure</h3>
                    <p className="text-white/70 text-base md:text-lg leading-tight max-w-xs font-medium">6000 km de pistes, de dunes et de dépassement de soi à travers le désert.</p>
                  </div>
                </Link>
              </motion.div>

              {/* Equipage - Horizontal Top */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="md:col-span-2 relative group overflow-hidden rounded-3xl shadow-xl h-[300px] md:h-auto"
              >
                <Link to="/equipage" className="block h-full">
                  <Editable contentKey="home_equipage_bg" label="Image Carte Équipage" type="image" className="absolute inset-0">
                    <SafeImage 
                      src={content['home_equipage_bg'] || "https://picsum.photos/seed/team-4l/1200/600"} 
                      alt="Team" 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  </Editable>
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-gray via-dark-gray/10 to-transparent opacity-80 pointer-events-none"></div>
                  <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end pointer-events-none">
                    <div>
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-4 shadow-lg">
                        <Users className="text-dark-gray" size={24} />
                      </div>
                      <h3 className="text-3xl md:text-4xl font-black text-white mb-2 uppercase tracking-tighter">L'Équipage</h3>
                      <p className="text-white/70 text-base md:text-lg font-medium">Cédric & Stéphane : L'alliance de la mécanique et du digital.</p>
                    </div>
                    <div className="hidden sm:block">
                      <div className="px-8 py-4 bg-white text-dark-gray font-black uppercase tracking-widest text-xs rounded-full">
                        <span>Découvrir le duo</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>

              {/* Mission - Small Bottom Left */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="relative group overflow-hidden rounded-3xl bg-dark-gray border border-white/10 transition-all shadow-lg h-[300px] md:h-auto"
              >
                <Link to="/aventure" className="block h-full p-8 flex flex-col justify-between relative z-10">
                  <Editable contentKey="home_mission_bg" label="Image Carte Mission" type="image" className="absolute inset-0 -z-10">
                    {content['home_mission_bg'] ? (
                      <SafeImage 
                        src={content['home_mission_bg']} 
                        alt="Mission" 
                        className="w-full h-full object-cover opacity-40 transition-transform duration-1000 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-dark-gray"></div>
                    )}
                  </Editable>
                  <div className="absolute inset-0 bg-dark-gray/40 -z-10 pointer-events-none"></div>
                  <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mb-6 shadow-sm">
                    <Heart className="text-dark-gray" size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl md:text-3xl font-black text-white mb-2 uppercase tracking-tighter">La Mission</h3>
                    <p className="text-white/60 text-sm md:text-base leading-tight font-medium">Solidarité et aide humanitaire concrète pour les enfants du désert.</p>
                  </div>
                  <div className="mt-10 flex items-center text-gold font-black text-xs uppercase tracking-[0.2em]">
                    En savoir plus <ArrowRight size={18} className="ml-2 group-hover:translate-x-2 transition-transform" />
                  </div>
                </Link>
              </motion.div>

              {/* Live - Small Bottom Right */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="relative group overflow-hidden rounded-3xl bg-gold shadow-2xl h-[300px] md:h-auto"
              >
                <Link to="/live" className="block h-full p-8 flex flex-col justify-between relative z-10">
                  <Editable contentKey="home_live_bg" label="Image Carte Live" type="image" className="absolute inset-0 -z-10">
                    {content['home_live_bg'] ? (
                      <SafeImage 
                        src={content['home_live_bg']} 
                        alt="Live" 
                        className="w-full h-full object-cover opacity-40 transition-transform duration-1000 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-gold"></div>
                    )}
                  </Editable>
                  <div className="absolute inset-0 bg-gold/40 -z-10 pointer-events-none"></div>
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-dark-gray rounded-full flex items-center justify-center shadow-lg">
                      <MapPin className="text-gold" size={24} />
                    </div>
                    <div className="flex items-center space-x-2 bg-dark-gray/10 border border-dark-gray/20 px-4 py-2 rounded-full">
                      <span className="w-2 h-2 bg-dark-gray rounded-full animate-pulse"></span>
                      <span className="text-[10px] font-black text-dark-gray uppercase tracking-widest">Live</span>
                    </div>
                  </div>
                  <div className="mt-auto">
                    <h3 className="text-2xl md:text-3xl font-black text-dark-gray mb-2 uppercase tracking-tighter">Suivi Live</h3>
                    <p className="text-dark-gray/70 text-sm md:text-base leading-tight font-medium">Vivez l'aventure en temps réel avec notre traceur GPS.</p>
                  </div>
                  <div className="mt-6 flex items-center text-dark-gray font-black text-xs uppercase tracking-[0.2em]">
                    Ouvrir la carte <ArrowRight size={18} className="ml-2 group-hover:translate-x-2 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>
      </LazySection>

      {/* Editorial Quote Section */}
      <LazySection placeholderHeight="400px">
        <section className="py-40 bg-dark-gray overflow-hidden relative">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <span className="text-gold font-bold tracking-[0.6em] text-[10px] uppercase mb-12 block">Manifeste 2027</span>
              <blockquote className="font-display text-5xl md:text-8xl lg:text-9xl font-black text-white leading-[0.8] tracking-tighter uppercase max-w-6xl mx-auto">
                "REPOUSSER LES <span className="text-gold font-serif italic font-medium">LIMITES</span> POUR SERVIR LA <span className="text-gold font-serif italic font-medium">SOLIDARITÉ</span>."
              </blockquote>
            </motion.div>
          </div>
        </section>
      </LazySection>

      {/* Impact Section */}
      <LazySection placeholderHeight="600px">
        <section className="py-32 bg-white text-dark-gray overflow-hidden relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
              <div>
                <motion.span 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  className="text-gold font-bold tracking-[0.4em] text-[10px] uppercase mb-6 block"
                >
                  Chiffres Clés
                </motion.span>
                <h2 className="font-display text-5xl md:text-7xl lg:text-8xl font-black mb-10 uppercase leading-[0.85] tracking-tighter">
                  UN IMPACT <br />
                  <span className="text-gold font-serif italic font-medium">MONDIAL</span>
                </h2>
                <p className="text-lg md:text-xl text-dark-gray/60 mb-12 leading-relaxed font-medium max-w-xl">
                  Le 4L Trophy est le plus grand événement sportif et solidaire d'Europe dédié aux jeunes. 
                  En 2027, nous porterons les couleurs de nos partenaires à travers 6000 km de défis.
                </p>
                <Link 
                  to="/nous-soutenir"
                  className="group relative inline-flex items-center justify-center px-10 py-5 bg-dark-gray text-white font-black rounded-full hover:bg-gold hover:text-dark-gray transition-all"
                >
                  <span className="flex items-center uppercase text-xs tracking-widest">
                    Nous Soutenir <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
                  </span>
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="aspect-square bg-paper rounded-3xl flex flex-col items-center justify-center p-8 text-center border border-dark-gray/5">
                    <Trophy className="text-gold mb-4" size={40} />
                    <Editable contentKey="stat_km" label="Stat KM" type="text">
                      <span className="text-5xl md:text-6xl font-black text-dark-gray tracking-tighter">{content['stat_km'] || "6000"}</span>
                    </Editable>
                    <Editable contentKey="stat_km_label" label="Label Stat KM" type="text">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-dark-gray/40 mt-2 font-bold">{content['stat_km_label'] || "Kilomètres"}</span>
                    </Editable>
                  </div>
                  <div className="aspect-square bg-gold rounded-3xl flex flex-col items-center justify-center p-8 text-center text-dark-gray">
                    <Users className="text-dark-gray mb-4" size={40} />
                    <Editable contentKey="stat_crews" label="Stat Équipages" type="text">
                      <span className="text-5xl md:text-6xl font-black tracking-tighter">{content['stat_crews'] || "1500"}</span>
                    </Editable>
                    <Editable contentKey="stat_crews_label" label="Label Stat Équipages" type="text">
                      <span className="text-[10px] uppercase tracking-[0.2em] font-bold mt-2">{content['stat_crews_label'] || "Équipages"}</span>
                    </Editable>
                  </div>
                </div>
                <div className="space-y-6 pt-12">
                  <div className="aspect-square bg-dark-gray rounded-3xl flex flex-col items-center justify-center p-8 text-center text-white">
                    <Calendar className="text-gold mb-4" size={40} />
                    <Editable contentKey="stat_days" label="Stat Jours" type="text">
                      <span className="text-5xl md:text-6xl font-black text-gold tracking-tighter">{content['stat_days'] || "10"}</span>
                    </Editable>
                    <Editable contentKey="stat_days_label" label="Label Stat Jours" type="text">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-2 font-bold">{content['stat_days_label'] || "Jours de Raid"}</span>
                    </Editable>
                  </div>
                  <div className="aspect-square bg-paper rounded-3xl flex flex-col items-center justify-center p-8 text-center border border-dark-gray/5">
                    <Heart className="text-gold mb-4" size={40} />
                    <Editable contentKey="stat_impact" label="Stat Impact" type="text">
                      <span className="text-5xl md:text-6xl font-black text-dark-gray tracking-tighter">{content['stat_impact'] || "20K"}</span>
                    </Editable>
                    <Editable contentKey="stat_impact_label" label="Label Stat Impact" type="text">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-dark-gray/40 mt-2 font-bold">{content['stat_impact_label'] || "Enfants aidés"}</span>
                    </Editable>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </LazySection>

      {/* Instagram Highlight Section */}
      <LazySection placeholderHeight="500px">
        <section className="py-32 bg-paper relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col items-center text-center mb-16">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                className="w-20 h-20 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white rounded-full flex items-center justify-center mb-8 shadow-xl"
              >
                <Zap size={40} />
              </motion.div>
              <span className="text-gold font-bold tracking-[0.4em] text-[10px] uppercase mb-4 block">Social Media</span>
              <h2 className="font-display text-5xl md:text-7xl lg:text-8xl font-black text-dark-gray mb-6 uppercase leading-[0.8] tracking-tighter">
                SUIVEZ-NOUS SUR <br />
                <span className="text-gold font-serif italic font-medium">INSTAGRAM</span>
              </h2>
              <p className="text-dark-gray/60 text-lg md:text-xl leading-relaxed max-w-2xl font-medium mb-12">
                Vivez les préparatifs, les coulisses et l'aventure en direct. 
                Rejoignez notre communauté de passionnés !
              </p>
              <a 
                href={content['instagram_url'] || "https://www.instagram.com/silverone_4ltrophy/"}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center justify-center px-10 py-5 bg-dark-gray text-white font-black rounded-full hover:bg-gold hover:text-dark-gray transition-all"
              >
                <span className="flex items-center uppercase text-xs tracking-widest">
                  Rejoindre @silverone_4ltrophy <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
                </span>
              </a>
            </div>
          </div>
        </section>
      </LazySection>
    </div>
  );
}
