import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Users, Heart, Globe } from 'lucide-react';
import { Editable } from '../AdminContext';
import { useSiteContent } from '../SiteContentContext';

export default function SchoolSection() {
  const { content } = useSiteContent();
  const schoolTitle = content['school_title'] || "L'ISTEF Toulouse, l'Excellence Digitale";
  const schoolDesc = content['school_desc'] || "L'institution académique qui propulse la stratégie de communication et l'ambition de l'Expédition Silver One.";

  const values = [
    {
      icon: <GraduationCap className="text-gold" />,
      title: "Formation d'Excellence",
      description: "L'ISTEF accompagne l'équipage dans la maîtrise de la gestion de projet et l'élaboration d'une stratégie de communication performante."
    },
    {
      icon: <Users className="text-gold" />,
      title: "Synergie d'Équipe",
      description: "Une institution qui cultive l'audace et valorise l'alliance stratégique de compétences complémentaires."
    },
    {
      icon: <Heart className="text-gold" />,
      title: "Engagement Solidaire",
      description: "Faire rayonner les valeurs de l'école à travers une mission humanitaire concrète, amplifiée par le digital."
    },
    {
      icon: <Globe className="text-gold" />,
      title: "Rayonnement International",
      description: "Transformer l'expédition en un storytelling immersif, permettant à notre communauté de vivre cette odyssée en temps réel."
    }
  ];

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Editable contentKey="school_title" label="Titre École" type="text">
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-dark-gray mb-6 uppercase leading-[0.9] tracking-tight">
              {schoolTitle.split(' ').map((word, i) => (
                <React.Fragment key={i}>
                  {word.toLowerCase().includes('digitale') ? <span className="text-gold font-serif italic font-medium">{word} </span> : word + ' '}
                </React.Fragment>
              ))}
            </h2>
          </Editable>
          <Editable contentKey="school_desc" label="Description École" type="textarea">
            <p className="text-dark-gray/60 max-w-2xl mx-auto text-lg md:text-xl font-medium italic">
              {schoolDesc}
            </p>
          </Editable>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="p-8 rounded-3xl bg-paper border border-dark-gray/5 hover:bg-paper/50 transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm mb-6">
                {value.icon}
              </div>
              <h3 className="font-bold text-dark-gray mb-3 uppercase tracking-tight">{value.title}</h3>
              <p className="text-sm text-dark-gray/60 leading-relaxed font-medium">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-16 p-10 rounded-[3rem] bg-dark-gray text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-gold flex items-center justify-center flex-shrink-0">
              <GraduationCap size={40} className="text-dark-gray" />
            </div>
            <div>
              <h4 className="text-2xl font-bold uppercase tracking-tight mb-1">Soutien Académique</h4>
              <p className="text-white/60 text-sm font-medium">L'ISTEF Toulouse soutient l'initiative Silver One.</p>
            </div>
          </div>
          <a 
            href="https://www.istef.fr" 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-8 py-4 bg-white text-dark-gray font-bold rounded-full hover:bg-gold hover:text-dark-gray transition-all uppercase text-xs tracking-widest"
          >
            Découvrir l'école
          </a>
        </div>
      </div>
    </section>
  );
}
