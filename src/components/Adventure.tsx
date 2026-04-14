import React from 'react';
import { motion } from 'motion/react';
import { Compass, Timer, Mountain, Flag } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';
import { Editable } from '../AdminContext';
import { SafeImage } from './SafeImage';

export default function Adventure() {
  const { content } = useSiteContent();
  const carImage = content['car_image'] || "https://images.unsplash.com/photo-1542314831-c6a4d14cdce8?auto=format&fit=crop&q=80&w=1000";
  const adventureTitle = content['adventure_title'] || "Le Défi : 6000 km d'Aventure";
  const adventureDesc = content['adventure_desc'] || "Une exposition itinérante sur 6000 km, de la France au cœur du Maroc. Plus qu'un rallye, c'est un test d'endurance et de solidarité.";

  const stats = [
    { icon: <Compass className="text-gold" size={16} />, title: "Le Départ", desc: "Biarritz - Début de l'aventure" },
    { icon: <Timer className="text-gold" size={16} />, title: "L'Épreuve", desc: "Un raid d'endurance, pas une course de vitesse" },
    { icon: <Mountain className="text-gold" size={16} />, title: "Le Terrain", desc: "Traversée de l'Espagne et désert marocain" },
    { icon: <Flag className="text-gold" size={16} />, title: "L'Objectif", desc: "Rallier Marrakech en surmontant les dunes" },
  ];

  return (
    <section id="aventure" className="relative py-32 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Editable contentKey="car_image" label="Image de fond Aventure" type="image" className="w-full h-full">
          <SafeImage 
            src={carImage} 
            alt="Notre 4L Silver One dans le désert" 
            className="w-full h-full object-cover"
          />
        </Editable>
        <div className="absolute inset-0 bg-dark-gray/85"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Editable contentKey="adventure_title" label="Titre Aventure" type="text">
              <h2 className="font-display text-5xl md:text-7xl lg:text-8xl font-black text-white mb-8 uppercase leading-[0.85] tracking-tighter">
                {adventureTitle.split(' ').map((word, i) => (
                  <React.Fragment key={i}>
                    {word.toLowerCase() === 'aventure' ? <span className="text-gold font-serif italic font-medium">{word} </span> : word + ' '}
                    {i === 1 && <br />}
                  </React.Fragment>
                ))}
              </h2>
            </Editable>
            <Editable contentKey="adventure_desc" label="Description Aventure" type="textarea">
              <p className="text-lg md:text-xl text-white/80 mb-16 leading-relaxed font-medium">
                {adventureDesc}
              </p>
            </Editable>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="flex items-start space-x-4 bg-white/5 p-8 rounded-3xl backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all">
                  <div className="p-4 bg-gold/20 rounded-full">
                    {stat.icon}
                  </div>
                  <div>
                    <h4 className="font-black text-white flex items-center gap-2 mb-2 text-lg uppercase tracking-tight">
                      {stat.title}
                    </h4>
                    <p className="text-sm text-white/60 leading-relaxed font-medium">{stat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
