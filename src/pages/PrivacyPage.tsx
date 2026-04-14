import React from 'react';
import { Editable } from '../AdminContext';

export default function PrivacyPage() {
  return (
    <div className="pt-32 pb-24 bg-paper min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Editable contentKey="privacy_title" label="Titre Politique de Confidentialité" type="text">
          <h1 className="font-display text-4xl font-bold text-dark-gray uppercase mb-8">
            Politique de <span className="text-gold italic">Confidentialité</span>
          </h1>
        </Editable>
        
        <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-gold/20">
          <Editable contentKey="privacy_content" label="Contenu Politique de Confidentialité" type="textarea">
            <div className="space-y-6 text-dark-gray/80">
              <div>
                <h3 className="text-xl font-bold text-dark-gray mb-2">1. Collecte des données</h3>
                <p>Nous collectons uniquement les données nécessaires au bon fonctionnement du site et à la communication avec nos sponsors et supporters. Aucune donnée n'est collectée à votre insu.</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-dark-gray mb-2">2. Utilisation des données</h3>
                <p>Les informations recueillies ne seront en aucun cas cédées, vendues ou louées à des tiers. Elles servent uniquement dans le cadre de la communication de l'Expédition Silver One pour le 4L Trophy 2027.</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-dark-gray mb-2">3. Vos droits</h3>
                <p>Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi "Informatique et Libertés", vous disposez d'un droit d'accès, de modification, de rectification et de suppression des données qui vous concernent. Pour l'exercer, contactez-nous à : silverone4ltrophy@gmail.com.</p>
              </div>
            </div>
          </Editable>
        </div>
      </div>
    </div>
  );
}
