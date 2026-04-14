import React from 'react';
import { Instagram, Mail, MapPin, Lock, Unlock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../SiteContentContext';
import { useAdmin } from '../AdminContext';

interface FooterProps {
  onAdminClick?: () => void;
}

export default function Footer({ onAdminClick }: FooterProps) {
  const { content } = useSiteContent();
  const { isAdminMode, login, logout } = useAdmin();
  const siteName = content['site_name'] || "SILVER ONE";
  const instagramUrl = content['instagram_url'] || "https://www.instagram.com/silverone_4ltrophy/";

  return (
    <footer className="bg-paper py-16 border-t border-dark-gray/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <span className="font-display font-bold text-2xl tracking-tighter text-dark-gray mb-6 block uppercase">
              {siteName}
            </span>
            <p className="text-dark-gray/60 max-w-sm mb-8">
              L'excellence technique et l'innovation digitale au service de l'action solidaire. 
              Équipage Silver One - 4L Trophy 2027.
            </p>
            <div className="flex space-x-4">
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-dark-gray text-white flex items-center justify-center hover:bg-gold transition-colors">
                <Instagram size={20} />
              </a>
              <a href="mailto:silverone4ltrophy@gmail.com" className="w-10 h-10 rounded-full bg-dark-gray text-white flex items-center justify-center hover:bg-gold transition-colors">
                <Mail size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-dark-gray mb-6 uppercase tracking-widest text-xs">Navigation</h4>
            <ul className="space-y-4">
              <li><Link to="/aventure" className="text-dark-gray/60 hover:text-gold text-sm transition-colors">L'Expédition</Link></li>
              <li><Link to="/equipage" className="text-dark-gray/60 hover:text-gold text-sm transition-colors">L'Équipage</Link></li>
              <li><Link to="/mission" className="text-dark-gray/60 hover:text-gold text-sm transition-colors">La Mission</Link></li>
              <li><Link to="/photos" className="text-dark-gray/60 hover:text-gold text-sm transition-colors">Photos</Link></li>
              <li><Link to="/live" className="text-dark-gray/60 hover:text-gold text-sm transition-colors">Suivi en Direct</Link></li>
              <li><Link to="/nous-soutenir" className="text-dark-gray/60 hover:text-gold text-sm transition-colors">Nous Soutenir</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-dark-gray mb-6 uppercase tracking-widest text-xs">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-center text-sm text-dark-gray/60">
                <MapPin size={16} className="mr-3 text-gold" />
                Toulouse & Bretagne, France
              </li>
              <li className="flex items-center text-sm text-dark-gray/60">
                <Mail size={16} className="mr-3 text-gold" />
                silverone4ltrophy@gmail.com
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-dark-gray/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-dark-gray/40">
            © 2027 Expédition Silver One - 4L Trophy. Tous droits réservés.
          </p>
          <div className="flex items-center space-x-6">
            <button 
              onClick={isAdminMode ? logout : login}
              className="text-dark-gray/10 hover:text-gold transition-colors"
              title={isAdminMode ? "Déconnexion Admin" : "Connexion Admin"}
            >
              {isAdminMode ? <Unlock size={12} /> : <Lock size={12} />}
            </button>
            <Link to="/mentions-legales" className="text-xs text-dark-gray/40 hover:text-dark-gray">Mentions Légales</Link>
            <Link to="/confidentialite" className="text-xs text-dark-gray/40 hover:text-dark-gray">Confidentialité</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
