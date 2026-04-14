import React from 'react';
import { motion } from 'motion/react';
import { Instagram, Mail, Menu, X, Settings } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useSiteContent } from '../SiteContentContext';
import { Editable, useAdmin } from '../AdminContext';
import { SafeImage } from './SafeImage';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { content } = useSiteContent();
  const { isAdminMode } = useAdmin();

  const siteLogo = content['site_logo'] || "https://zupimages.net/up/26/12/iqr9.png";
  const siteName = content['site_name'] || "SILVER ONE";
  const instagramUrl = content['instagram_url'] || "https://www.instagram.com/silverone_4ltrophy/";

  const navLinks = [
    { name: 'Accueil', href: '/' },
    { name: 'L\'Aventure', href: '/aventure' },
    { name: 'L\'Équipage', href: '/equipage' },
    { name: 'Photos', href: '/photos' },
    { name: 'Suivi Live', href: '/live' },
    { name: 'Nous Soutenir', href: '/nous-soutenir' },
  ];

  if (isAdminMode) {
    navLinks.push({ name: 'Paramètres', href: '/admin' });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-paper/90 backdrop-blur-lg border-b border-gold/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center group">
            <Editable contentKey="site_logo" label="Logo du site" type="image">
              <SafeImage 
                src={siteLogo} 
                alt={`${siteName} Logo`} 
                className="w-20 h-20 rounded-full border-2 border-gold shadow-lg mr-4 object-cover group-hover:scale-110 transition-transform"
              />
            </Editable>
            <div className="flex flex-col">
              <Editable contentKey="site_name" label="Nom du site" type="text">
                <span className="font-display font-bold text-xl tracking-tighter text-dark-gray leading-none uppercase">
                  {siteName}
                </span>
              </Editable>
              <span className="text-[8px] font-bold text-gold uppercase tracking-[0.3em] mt-1">
                Cap sur 2027
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.href}
                className={({ isActive }) => 
                  `text-xs font-black uppercase tracking-widest transition-all hover:text-gold ${
                    isActive ? 'text-gold' : 'text-dark-gray'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
            <div className="flex items-center space-x-4 ml-4 border-l border-dark-gray/10 pl-6">
              <a 
                href={instagramUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center space-x-2 px-6 py-2.5 bg-dark-gray text-white text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-gold hover:text-dark-gray transition-all shadow-md"
              >
                <Instagram size={14} />
                <span className="hidden sm:block">Instagram</span>
              </a>
              <a href="mailto:silverone4ltrophy@gmail.com" className="text-dark-gray hover:text-gold transition-colors">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-dark-gray p-2"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:hidden bg-paper border-b border-gold/10 px-4 pt-2 pb-6 space-y-1"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.href}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => 
                `block px-3 py-4 text-base font-bold uppercase tracking-widest transition-all ${
                  isActive ? 'text-gold' : 'text-dark-gray/60'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
          <div className="flex flex-col space-y-4 px-3 pt-6 border-t border-dark-gray/5">
            <a 
              href={instagramUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center justify-center space-x-3 w-full py-4 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white font-black uppercase tracking-widest transform -skew-x-12"
            >
              <Instagram size={20} className="skew-x-12" />
              <span className="skew-x-12">Nous suivre sur Instagram</span>
            </a>
            <a href="mailto:silverone4ltrophy@gmail.com" className="flex items-center justify-center space-x-3 w-full py-4 border border-dark-gray/10 text-dark-gray font-black uppercase tracking-widest transform -skew-x-12">
              <Mail size={20} className="skew-x-12" />
              <span className="skew-x-12">Nous contacter</span>
            </a>
          </div>
        </motion.div>
      )}
    </nav>
  );
}
