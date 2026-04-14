import React from 'react';
import { motion } from 'motion/react';
import { TEAM } from '../mockData';
import { useSiteContent } from '../SiteContentContext';
import { Editable } from '../AdminContext';
import { SafeImage } from './SafeImage';

export default function About() {
  const { content } = useSiteContent();
  const aboutTitle = content['about_title'] || "Un Duo 100% Complémentaire";
  const aboutDesc = content['about_desc'] || "\"Cédric s'assure que la voiture avance, Stéphane s'assure que tout le monde la regarde.\"";

  return (
    <section id="equipage" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <Editable contentKey="about_title" label="Titre Équipage" type="text">
            <h2 className="font-display text-5xl md:text-7xl lg:text-8xl font-black text-dark-gray mb-6 uppercase leading-[0.85] tracking-tighter">
              {aboutTitle.split(' ').map((word, i) => (
                <React.Fragment key={i}>
                  {word.toLowerCase() === 'complémentaire' ? <span className="text-gold font-serif italic font-medium">{word} </span> : word + ' '}
                </React.Fragment>
              ))}
            </h2>
          </Editable>
          <Editable contentKey="about_desc" label="Description Équipage" type="textarea">
            <p className="text-dark-gray/60 max-w-2xl mx-auto text-lg md:text-xl font-medium italic">
              {aboutDesc}
            </p>
          </Editable>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {TEAM.map((member, index) => {
            const dynamicImageUrl = member.name.includes('Cédric') 
              ? content['team_cedric'] || member.imageUrl
              : content['team_stephane'] || member.imageUrl;
            
            const contentKey = member.name.includes('Cédric') ? 'team_cedric' : 'team_stephane';

            return (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="bg-paper rounded-[3rem] overflow-hidden border border-dark-gray/5 group hover:border-gold/30 transition-all flex flex-col md:flex-row"
              >
                <div className="w-full md:w-1/2 aspect-square overflow-hidden">
                  <Editable contentKey={contentKey} label={`Photo ${member.name}`} type="image" className="w-full h-full">
                    <SafeImage 
                      src={dynamicImageUrl} 
                      alt={member.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </Editable>
                </div>
                <div className="p-10 w-full md:w-1/2 flex flex-col justify-center">
                  <div className="mb-4">
                    <h3 className="text-2xl font-bold text-dark-gray mb-1">{member.name}</h3>
                    <p className="text-gold font-bold text-xs uppercase tracking-widest">{member.role}</p>
                  </div>
                  <p className="text-dark-gray/60 text-sm leading-relaxed mb-6">
                    {member.bio}
                  </p>
                  <div className="pt-6 border-t border-dark-gray/10">
                    <span className="text-[10px] font-bold text-dark-gray/30 uppercase tracking-widest">
                      {member.name.includes('Cédric') ? "Expertise Mécanique" : "Stratégie Digitale"}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
