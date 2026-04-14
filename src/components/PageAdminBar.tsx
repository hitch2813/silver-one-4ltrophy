import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Settings, Edit2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminSettingsModal from './AdminSettingsModal';

export default function PageAdminBar() {
  const { isAdminMode, isEditMode, setIsEditMode } = useAdmin();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  if (!isAdminMode) return null;

  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[150] bg-dark-gray/90 text-white px-1.5 py-1.5 rounded-full shadow-2xl border border-gold/30 flex items-center space-x-1 backdrop-blur-md max-w-[95vw]">
        <Link to="/admin" className="flex items-center space-x-2 px-3 sm:px-4 py-2 border-r border-white/10 hover:bg-white/10 transition-colors rounded-l-full">
          <div className="w-2 h-2 rounded-full bg-gold animate-pulse"></div>
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] hidden xs:inline">Admin</span>
        </Link>
        
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-full transition-all hover:bg-white/10"
        >
          <Settings size={16} />
          <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">
            Paramètres
          </span>
        </button>

        <div className="w-px h-6 bg-white/10 mx-1"></div>

        <button 
          onClick={() => setIsEditMode(!isEditMode)}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-full transition-all ${
            isEditMode ? 'bg-gold text-dark-gray' : 'hover:bg-white/10'
          }`}
        >
          <Edit2 size={16} />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            {isEditMode ? 'Quitter l\'édition' : 'Édition Visuelle'}
          </span>
        </button>
      </div>

      <AdminSettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </>
  );
}
