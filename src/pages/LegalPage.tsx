import React from 'react';
import { Editable } from '../AdminContext';

export default function LegalPage() {
  return (
    <div className="pt-32 pb-24 bg-paper min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Editable contentKey="legal_title" label="Titre Mentions Légales" type="text">
          <h1 className="font-display text-4xl font-bold text-dark-gray uppercase mb-8">
            Mentions <span className="text-gold italic">Légales</span>
          </h1>
        </Editable>
        
        <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-gold/20">
          <Editable contentKey="legal_content" label="Contenu Mentions Légales" type="textarea">
            <div className="space-y-6 text-dark-gray/80">
              <div>
                <h3 className="text-xl font-bold text-dark-gray mb-2">1. Éditeur du site</h3>
                <p>Expédition Silver One - 4L Trophy 2027<br/>
                Email : silverone4ltrophy@gmail.com</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-dark-gray mb-2">2. Hébergement</h3>
                <p>Ce site est hébergé par Google Cloud.</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-dark-gray mb-2">3. Propriété intellectuelle</h3>
                <p>L'ensemble de ce site relève de la législation française et internationale sur le droit d'auteur et la propriété intellectuelle. Tous les droits de reproduction sont réservés, y compris pour les documents téléchargeables et les représentations iconographiques et photographiques.</p>
              </div>
            </div>
          </Editable>
        </div>
      </div>
    </div>
  );
}
