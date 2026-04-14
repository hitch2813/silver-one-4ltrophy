import React from 'react';
import Adventure from '../components/Adventure';
import Mission from '../components/Mission';
import SchoolSection from '../components/SchoolSection';
import Timeline from '../components/Timeline';
import { Stage } from '../types';
import { Editable } from '../AdminContext';
import { useSiteContent } from '../SiteContentContext';
import { LazySection } from '../components/LazySection';

interface AdventurePageProps {
  stages: Stage[];
}

export default function AdventurePage({ stages }: AdventurePageProps) {
  const { content } = useSiteContent();
  const helpTitle = content['mission_help_title'] || "Pourquoi Nous Aider ?";
  const helpDesc = content['mission_help_desc'] || "Chaque don, chaque partenariat nous permet d'acheter plus de fournitures, de financer des projets de construction d'écoles et d'assurer le transport de tout ce matériel jusqu'aux populations les plus isolées du désert.";

  return (
    <div className="pt-20">
      <Adventure />
      
      <LazySection placeholderHeight="600px">
        <Mission />
      </LazySection>
      
      <LazySection placeholderHeight="600px">
        <SchoolSection />
      </LazySection>

      <LazySection placeholderHeight="800px">
        <div className="bg-paper py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Editable contentKey="adventure_timeline_title" label="Titre Itinéraire" type="text">
                <h2 className="font-display text-5xl md:text-7xl font-black text-dark-gray uppercase tracking-tighter">
                  L'Itinéraire <span className="text-gold font-serif italic font-medium">Détaillé</span>
                </h2>
              </Editable>
            </div>
            <Timeline stages={stages} />
          </div>
        </div>
      </LazySection>

      <LazySection placeholderHeight="400px">
        <section className="py-24 bg-dark-gray text-white">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <Editable contentKey="mission_help_title" label="Titre Pourquoi Nous Aider" type="text">
              <h2 className="font-display text-5xl md:text-7xl font-black mb-8 uppercase tracking-tighter">
                {helpTitle.split(' ').map((word, i) => (
                  <React.Fragment key={i}>
                    {word.toLowerCase() === 'aider' || word.toLowerCase() === 'aider ?' ? <span className="text-gold font-serif italic font-medium">{word} </span> : word + ' '}
                  </React.Fragment>
                ))}
              </h2>
            </Editable>
            <Editable contentKey="mission_help_desc" label="Description Pourquoi Nous Aider" type="textarea">
              <p className="text-lg md:text-xl text-white/70 leading-relaxed mb-12 font-medium">
                {helpDesc}
              </p>
            </Editable>
            <div className="flex flex-wrap justify-center gap-6">
              <div className="px-10 py-6 border border-gold/30 rounded-3xl bg-white/5 backdrop-blur-sm">
                <span className="block text-4xl font-black text-gold mb-2 tracking-tighter">100%</span>
                <span className="text-xs uppercase tracking-widest text-white/40 font-bold">Dons reversés</span>
              </div>
              <div className="px-10 py-6 border border-gold/30 rounded-3xl bg-white/5 backdrop-blur-sm">
                <span className="block text-4xl font-black text-gold mb-2 tracking-tighter">50kg</span>
                <span className="text-xs uppercase tracking-widest text-white/40 font-bold">Matériel / équipage</span>
              </div>
            </div>
          </div>
        </section>
      </LazySection>
    </div>
  );
}
