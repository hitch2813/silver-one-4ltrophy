import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Sponsor } from '../types';
import SponsorshipPacks from '../components/SponsorshipPacks';
import { Editable } from '../AdminContext';
import { SafeImage } from '../components/SafeImage';
import { useSiteContent } from '../SiteContentContext';
import { motion } from 'motion/react';
import { Package, HeartHandshake, Car, ShieldCheck, ShoppingBag, Utensils } from 'lucide-react';
import { LazySection } from '../components/LazySection';

export default function SupportUsPage() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const { content } = useSiteContent();
  
  // We use a working default image of a car in the desert
  const supportCarImage = content['support_car_image'] || "https://images.unsplash.com/photo-1534157458716-11f81d42ce8e?auto=format&fit=crop&q=80&w=1000";

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'sponsors'), (snapshot) => {
      const sponsorList: Sponsor[] = [];
      snapshot.forEach((doc) => {
        sponsorList.push({ id: doc.id, ...doc.data() } as Sponsor);
      });
      setSponsors(sponsorList);
    }, (error) => {
      console.error("Error fetching sponsors:", error);
    });
    return () => unsubscribe();
  }, []);

  const materialDonations = [
    { icon: <Package size={32} />, label: "Fournitures scolaires", desc: "Cahiers, stylos, cartables pour les enfants." },
    { icon: <ShoppingBag size={32} />, label: "Sacs & Bagagerie", desc: "Sacs à dos, sacs de transport pour le raid." },
    { icon: <Utensils size={32} />, label: "Denrées alimentaires", desc: "Conserves, barres énergétiques, eau." },
    { icon: <ShieldCheck size={32} />, label: "Services & Assurance", desc: "Assurance véhicule, assistance juridique." },
    { icon: <Car size={32} />, label: "Prêt de matériel", desc: "Outils, pièces détachées, équipement de camping." },
    { icon: <HeartHandshake size={32} />, label: "Mécénat de compétences", desc: "Communication, mécanique, logistique." },
  ];

  return (
    <div className="pt-20">
      <section className="py-24 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Editable contentKey="support_title" label="Titre Support" type="text">
              <h2 className="font-display text-4xl md:text-6xl font-bold text-dark-gray uppercase">
                Nous <span className="text-gold italic">Soutenir</span>
              </h2>
            </Editable>
            <Editable contentKey="support_desc" label="Description Support" type="textarea">
              <p className="text-dark-gray/60 mt-4 max-w-2xl mx-auto">
                Ils nous font confiance pour cette aventure. Rejoignez-les et donnez de la visibilité à votre entreprise.
              </p>
            </Editable>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative max-w-xl mx-auto mb-24 group px-4"
          >
            {/* Decorative background card */}
            <div className="absolute inset-0 bg-gold transform rotate-3 rounded-3xl transition-transform duration-500 group-hover:rotate-6 shadow-xl"></div>
            
            {/* Main image card */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-8 border-white bg-white transform transition-transform duration-500 group-hover:-translate-y-2">
              <Editable contentKey="support_car_image" label="Image 4L Support" type="image" className="w-full h-full block">
                <SafeImage 
                  src={supportCarImage} 
                  alt="Notre 4L" 
                  className="w-full h-auto max-h-[450px] object-cover"
                />
              </Editable>
            </div>
          </motion.div>

          {sponsors.length > 0 && (
            <LazySection placeholderHeight="200px">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24">
                {sponsors.map((sponsor) => (
                  <div key={sponsor.id} className="flex flex-col items-center gap-2">
                    <a 
                      href={`mailto:silverone4ltrophy@gmail.com?subject=Contact concernant ${sponsor.name}`}
                      className="flex items-center justify-center grayscale hover:grayscale-0 transition-all duration-300 hover:scale-105 p-4"
                    >
                      <SafeImage src={sponsor.logoUrl} alt={sponsor.name} className="max-h-24 max-w-full object-contain" />
                    </a>
                    {sponsor.websiteUrl && (
                      <a href={sponsor.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-gold hover:underline">
                        Visiter le site
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </LazySection>
          )}

          <LazySection placeholderHeight="800px">
            <SponsorshipPacks />
          </LazySection>

          {/* New Material Donation Section */}
          <LazySection placeholderHeight="600px">
            <div className="mt-32">
              <div className="text-center mb-16">
                <Editable contentKey="support_material_title" label="Titre Dons Matériels" type="text">
                  <h3 className="font-display text-3xl md:text-5xl font-bold text-dark-gray uppercase">
                    Dons <span className="text-gold italic">Matériels & Services</span>
                  </h3>
                </Editable>
                <Editable contentKey="support_material_desc" label="Description Dons Matériels" type="textarea">
                  <p className="text-dark-gray/60 mt-4 max-w-2xl mx-auto">
                    Le soutien n'est pas que financier. Nous avons besoin de matériel et de compétences pour mener à bien notre mission humanitaire.
                  </p>
                </Editable>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {materialDonations.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white p-8 rounded-[2rem] shadow-xl border border-dark-gray/5 hover:border-gold/30 transition-all group"
                  >
                    <div className="w-16 h-16 bg-paper rounded-2xl flex items-center justify-center text-gold mb-6 group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <h4 className="text-xl font-bold text-dark-gray mb-3 uppercase tracking-tight">{item.label}</h4>
                    <p className="text-dark-gray/60 text-sm leading-relaxed mb-6">{item.desc}</p>
                    <a 
                      href={`mailto:silverone4ltrophy@gmail.com?subject=Contact pour : ${item.label}`}
                      className="text-xs font-bold text-gold uppercase tracking-widest hover:underline flex items-center gap-2"
                    >
                      Nous contacter
                    </a>
                  </motion.div>
                ))}
              </div>

              <div className="mt-16 text-center">
                <motion.a
                  href="mailto:silverone4ltrophy@gmail.com?subject=Proposition de don matériel ou service"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center space-x-3 px-10 py-4 bg-dark-gray text-white font-bold rounded-full hover:bg-gold hover:text-dark-gray transition-all shadow-xl group"
                >
                  <HeartHandshake size={20} className="group-hover:animate-pulse" />
                  <span>Proposer un don ou un service</span>
                </motion.a>
              </div>
            </div>
          </LazySection>
        </div>
      </section>

      <LazySection placeholderHeight="300px">
        <section className="py-24 bg-gold text-dark-gray">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <Editable contentKey="support_cta_title" label="Titre CTA Support" type="text">
              <h2 className="font-display text-4xl font-bold mb-8 uppercase">
                Prêt à <span className="italic">Embarquer ?</span>
              </h2>
            </Editable>
            <Editable contentKey="support_cta_desc" label="Description CTA Support" type="textarea">
              <p className="text-lg font-medium mb-12">
                Contactez-nous pour recevoir plus d'informations et discuter des opportunités de collaboration.
              </p>
            </Editable>
            <a 
              href="mailto:silverone4ltrophy@gmail.com"
              className="inline-block px-12 py-5 bg-dark-gray text-white font-bold rounded-full hover:bg-white hover:text-dark-gray transition-all shadow-xl"
            >
              Nous Contacter
            </a>
          </div>
        </section>
      </LazySection>
    </div>
  );
}
