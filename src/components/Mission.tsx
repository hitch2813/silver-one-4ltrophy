import React from 'react';
import { motion } from 'motion/react';
import { Backpack, Heart, School, Box } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';
import { Editable } from '../AdminContext';

export default function Mission() {
  const { content } = useSiteContent();
  const missionTitle = content['mission_title'] || "L'Engagement Humanitaire au Cœur de l'Expédition";
  const missionDesc = content['mission_desc'] || "Au-delà du défi sportif, notre mission est d'apporter un soutien concret et durable aux communautés isolées du désert marocain.";

  const missions = [
    {
      icon: <Backpack className="text-gold" size={32} />,
      title: "Enfants du Désert",
      description: "Acheminement de 50 kg de matériel scolaire et sportif (cahiers, stylos, ballons) + dons pour la construction d'écoles."
    },
    {
      icon: <Box className="text-gold" size={32} />,
      title: "Croix-Rouge française",
      description: "Remise de 10 kg de denrées alimentaires non périssables au Village Départ à Biarritz pour les familles en difficulté."
    }
  ];

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Editable contentKey="mission_title" label="Titre Mission" type="text">
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-dark-gray mb-6 uppercase leading-[0.9] tracking-tight">
              {missionTitle.split(' ').map((word, i) => (
                <React.Fragment key={i}>
                  {word.toLowerCase() === 'mission' || word.toLowerCase() === 'humanitaire' ? <span className="text-gold font-serif italic font-medium">{word} </span> : word + ' '}
                </React.Fragment>
              ))}
            </h2>
          </Editable>
          <Editable contentKey="mission_desc" label="Description Mission" type="textarea">
            <p className="text-dark-gray/60 max-w-2xl mx-auto text-lg md:text-xl font-medium italic">
              {missionDesc}
            </p>
          </Editable>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {missions.map((mission, index) => (
            <motion.div
              key={mission.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="p-10 rounded-[2.5rem] bg-paper border border-dark-gray/5 flex flex-col items-center text-center group hover:border-gold/30 transition-all"
            >
              <div className="mb-6 p-4 bg-white rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                {mission.icon}
              </div>
              <h3 className="text-2xl font-bold text-dark-gray mb-4">{mission.title}</h3>
              <p className="text-dark-gray/60 leading-relaxed">
                {mission.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
