import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Star, ShieldCheck, Zap, Heart } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';
import { Editable } from '../AdminContext';

export default function SponsorshipPacks() {
  const { content } = useSiteContent();
  const leetchiLink = content['leetchi_link'] || "https://www.leetchi.com/fr/c/4l-trophy-soutient-1230410?utm_source=copylink&utm_medium=social_sharing";
  const packsTitle = content['packs_title'] || "Devenir Mécène";
  const packsDesc = content['packs_desc'] || "Associez l'image de votre entreprise à notre expédition solidaire. Découvrez nos offres de partenariat sur-mesure pour nous accompagner dans le désert.";

  const packs = [
    {
      name: "Pack Starter",
      price: "100€ - 300€",
      logo: "Ailes ou Coffre",
      digital: "Mention en Story",
      color: "border-silver",
      icon: <Zap className="text-silver" />
    },
    {
      name: "Pack Expédition",
      price: "500€ - 800€",
      logo: "Portières ou Toit",
      digital: "1 Post dédié sur les réseaux",
      color: "border-gold",
      icon: <Star className="text-gold" />
    },
    {
      name: "Pack Silver One",
      price: "1000€ - 1500€",
      logo: "Capot ou Flancs (Grande taille)",
      digital: "1 Vidéo dédiée / Vlog",
      bonus: "3 Photos HD dans le désert",
      color: "border-dark-gray",
      icon: <ShieldCheck className="text-dark-gray" />
    },
    {
      name: "Soutien Majeur",
      price: "2000€ et +",
      logo: "Exclusivité : Capot ou Côtés complets",
      digital: "Ambassadeur global + Shooting produit",
      bonus: "Présence de la 4L dans vos locaux",
      color: "border-gold bg-gold/5",
      icon: <Star className="text-gold" fill="currentColor" />
    }
  ];

  return (
    <section id="nous-soutenir" className="py-24 bg-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Editable contentKey="packs_title" label="Titre Packs" type="text">
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-dark-gray mb-6 uppercase leading-[0.9] tracking-tight">
              {packsTitle.split(' ').map((word, i) => (
                <React.Fragment key={i}>
                  {word.toLowerCase() === 'mécène' || word.toLowerCase() === 'mécènes' ? <span className="text-gold font-serif italic font-medium">{word}</span> : word + ' '}
                </React.Fragment>
              ))}
            </h2>
          </Editable>
          <Editable contentKey="packs_desc" label="Description Packs" type="textarea">
            <p className="text-dark-gray/60 max-w-2xl mx-auto text-lg md:text-xl font-medium italic">
              {packsDesc}
            </p>
          </Editable>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {packs.map((pack, index) => (
            <motion.div
              key={pack.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`p-8 rounded-3xl border-2 bg-white flex flex-col h-full ${pack.color} hover:shadow-xl transition-all`}
            >
              <div className="mb-6 flex justify-between items-start">
                <div className="p-3 bg-paper rounded-xl">
                  {pack.icon}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-dark-gray/40">Pack</span>
              </div>
              
              <h3 className="text-2xl font-bold text-dark-gray mb-2 uppercase tracking-tight">{pack.name}</h3>
              <div className="text-3xl font-bold text-gold mb-6 tracking-tighter">{pack.price}</div>
              
              <div className="space-y-4 mb-8 flex-grow">
                <div className="flex items-start text-sm">
                  <CheckCircle2 size={16} className="mr-2 text-gold shrink-0 mt-0.5" />
                  <span className="text-dark-gray/70 font-medium"><strong>Logo :</strong> {pack.logo}</span>
                </div>
                <div className="flex items-start text-sm">
                  <CheckCircle2 size={16} className="mr-2 text-gold shrink-0 mt-0.5" />
                  <span className="text-dark-gray/70 font-medium"><strong>Digital :</strong> {pack.digital}</span>
                </div>
                {pack.bonus && (
                  <div className="flex items-start text-sm">
                    <CheckCircle2 size={16} className="mr-2 text-gold shrink-0 mt-0.5" />
                    <span className="text-dark-gray/70 font-medium"><strong>Bonus :</strong> {pack.bonus}</span>
                  </div>
                )}
              </div>
              
              <a 
                href={`mailto:silverone4ltrophy@gmail.com?subject=Demande de partenariat : ${pack.name}`}
                className="w-full py-4 bg-dark-gray text-white font-black rounded-full hover:bg-gold hover:text-dark-gray transition-all text-center text-xs uppercase tracking-widest"
              >
                Choisir ce pack
              </a>
            </motion.div>
          ))}
        </div>

        {/* Leetchi Donation Section for Individuals (Less prominent, below) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto bg-white rounded-[3rem] p-10 border border-dark-gray/5 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl"
        >
          <div className="text-left flex-1">
            <h3 className="font-display text-3xl font-bold text-dark-gray mb-2 flex items-center gap-2 uppercase tracking-tight">
              <Heart className="text-gold" size={28} />
              Coup de pouce <span className="text-gold font-serif italic font-medium">Particulier</span>
            </h3>
            <p className="text-dark-gray/60 text-sm leading-relaxed font-medium">
              Vous êtes un particulier et souhaitez nous apporter un soutien supplémentaire ? 
              En plus de nos sponsors officiels, chaque petit geste compte énormément pour nous aider à boucler notre budget et réaliser cette mission solidaire !
            </p>
          </div>
          <a 
            href={leetchiLink}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center space-x-2 px-8 py-4 bg-dark-gray text-white font-black rounded-full hover:bg-gold hover:text-dark-gray transition-all text-xs uppercase tracking-widest"
          >
            <Heart size={16} />
            <span>Cagnotte Leetchi</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
