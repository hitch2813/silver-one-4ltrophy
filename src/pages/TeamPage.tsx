import React from 'react';
import About from '../components/About';
import { Editable } from '../AdminContext';
import { LazySection } from '../components/LazySection';

export default function TeamPage() {
  return (
    <div className="pt-20">
      <About />
      <LazySection placeholderHeight="400px">
        <section className="py-24 bg-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="p-10 bg-white rounded-3xl shadow-xl border border-dark-gray/5">
                <h3 className="font-display text-6xl font-black text-gold mb-4 tracking-tighter">01</h3>
                <Editable contentKey="team_step1_title" label="Titre Étape 1" type="text">
                  <h4 className="text-xl font-black text-dark-gray mb-4 uppercase tracking-tight">Préparation</h4>
                </Editable>
                <Editable contentKey="team_step1_desc" label="Description Étape 1" type="textarea">
                  <p className="text-sm text-dark-gray/60 font-medium leading-relaxed">Plus d'un an de préparation mécanique et physique pour affronter les dunes.</p>
                </Editable>
              </div>
              <div className="p-10 bg-white rounded-3xl shadow-xl border border-dark-gray/5">
                <h3 className="font-display text-6xl font-black text-gold mb-4 tracking-tighter">02</h3>
                <div className="relative">
                  <Editable contentKey="team_step2_title" label="Titre Étape 2" type="text">
                    <h4 className="text-xl font-black text-dark-gray mb-4 uppercase tracking-tight">Navigation</h4>
                  </Editable>
                  <Editable contentKey="team_step2_desc" label="Description Étape 2" type="textarea">
                    <p className="text-sm text-dark-gray/60 font-medium leading-relaxed">Apprentissage de la boussole et du roadbook, les seuls outils autorisés.</p>
                  </Editable>
                </div>
              </div>
              <div className="p-10 bg-white rounded-3xl shadow-xl border border-dark-gray/5">
                <h3 className="font-display text-6xl font-black text-gold mb-4 tracking-tighter">03</h3>
                <Editable contentKey="team_step3_title" label="Titre Étape 3" type="text">
                  <h4 className="text-xl font-black text-dark-gray mb-4 uppercase tracking-tight">Solidarité</h4>
                </Editable>
                <Editable contentKey="team_step3_desc" label="Description Étape 3" type="textarea">
                  <p className="text-sm text-dark-gray/60 font-medium leading-relaxed">Une entraide constante entre les équipages pour que tout le monde arrive.</p>
                </Editable>
              </div>
            </div>
          </div>
        </section>
      </LazySection>
    </div>
  );
}
