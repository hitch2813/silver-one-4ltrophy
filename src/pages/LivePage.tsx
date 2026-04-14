import React from 'react';
import LiveMap from '../components/LiveMap';
import Timeline from '../components/Timeline';
import { Stage } from '../types';
import { Editable } from '../AdminContext';
import { LazySection } from '../components/LazySection';

interface LivePageProps {
  stages: Stage[];
}

export default function LivePage({ stages }: LivePageProps) {
  return (
    <div className="pt-20">
      <section className="py-12 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Editable contentKey="live_title" label="Titre Live" type="text">
              <h2 className="font-display text-4xl md:text-6xl font-bold text-dark-gray uppercase">
                Suivi en <span className="text-gold italic">Direct</span>
              </h2>
            </Editable>
            <Editable contentKey="live_desc" label="Description Live" type="textarea">
              <p className="text-dark-gray/60 mt-4">
                Restez connectés avec l'équipage Silver One tout au long du raid.
              </p>
            </Editable>
          </div>
          <LiveMap stages={stages} />
        </div>
      </section>
      
      <LazySection placeholderHeight="800px">
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Editable contentKey="live_log_title" label="Titre Journal de Bord" type="text">
                <h3 className="font-display text-3xl font-bold text-dark-gray uppercase">
                  Journal de <span className="text-gold italic">Bord</span>
                </h3>
              </Editable>
            </div>
            <Timeline stages={stages} />
          </div>
        </section>
      </LazySection>
    </div>
  );
}
