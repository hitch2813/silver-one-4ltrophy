import React, { useState, useRef } from 'react';
import { X, Save, Image as ImageIcon, Type, AlignLeft, Upload, Loader2, CheckCircle2, Camera } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';
import { storage, handleFirestoreError, OperationType } from '../firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import GalleryAdmin from './GalleryAdmin';
import { SafeImage } from './SafeImage';

interface AdminSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TABS = [
  {
    id: 'accueil',
    label: 'Accueil',
    fields: [
      { key: 'site_name', label: 'Nom du site', type: 'text' },
      { key: 'site_logo', label: 'Logo du site', type: 'image' },
      { key: 'hero_bg', label: 'Image de fond Hero', type: 'image' },
      { key: 'hero_title', label: 'Titre Hero', type: 'text' },
      { key: 'hero_subtitle', label: 'Sous-titre Hero', type: 'textarea' },
      { key: 'instagram_url', label: 'Lien Instagram', type: 'text' },
      { key: 'home_aventure_bg', label: 'Image Carte Aventure', type: 'image' },
      { key: 'home_equipage_bg', label: 'Image Carte Équipage', type: 'image' },
      { key: 'home_mission_bg', label: 'Image Carte Mission', type: 'image' },
      { key: 'home_live_bg', label: 'Image Carte Live', type: 'image' },
    ]
  },
  {
    id: 'aventure',
    label: 'Aventure',
    fields: [
      { key: 'adventure_title', label: 'Titre Aventure', type: 'text' },
      { key: 'adventure_desc', label: 'Description Aventure', type: 'textarea' },
      { key: 'car_image', label: 'Photo de la 4L', type: 'image' },
      { key: 'adventure_timeline_title', label: 'Titre Itinéraire', type: 'text' },
    ]
  },
  {
    id: 'equipage',
    label: "L'Équipage",
    fields: [
      { key: 'about_title', label: 'Titre Équipage', type: 'text' },
      { key: 'about_desc', label: 'Description Équipage', type: 'textarea' },
      { key: 'team_cedric', label: 'Photo Cédric', type: 'image' },
      { key: 'team_stephane', label: 'Photo Stéphane', type: 'image' },
      { key: 'team_step1_title', label: 'Titre Étape 1', type: 'text' },
      { key: 'team_step1_desc', label: 'Description Étape 1', type: 'textarea' },
      { key: 'team_step2_title', label: 'Titre Étape 2', type: 'text' },
      { key: 'team_step2_desc', label: 'Description Étape 2', type: 'textarea' },
      { key: 'team_step3_title', label: 'Titre Étape 3', type: 'text' },
      { key: 'team_step3_desc', label: 'Description Étape 3', type: 'textarea' },
    ]
  },
  {
    id: 'mission',
    label: 'La Mission',
    fields: [
      { key: 'mission_title', label: 'Titre Mission', type: 'text' },
      { key: 'mission_desc', label: 'Description Mission', type: 'textarea' },
      { key: 'mission_help_title', label: 'Titre Pourquoi Nous Aider', type: 'text' },
      { key: 'mission_help_desc', label: 'Description Pourquoi Nous Aider', type: 'textarea' },
    ]
  },
  {
    id: 'live',
    label: 'Suivi Live',
    fields: [
      { key: 'live_title', label: 'Titre Live', type: 'text' },
      { key: 'live_desc', label: 'Description Live', type: 'textarea' },
      { key: 'live_log_title', label: 'Titre Journal de Bord', type: 'text' },
    ]
  },
  {
    id: 'support',
    label: 'Nous Soutenir',
    fields: [
      { key: 'support_title', label: 'Titre Support', type: 'text' },
      { key: 'support_desc', label: 'Description Support', type: 'textarea' },
      { key: 'support_car_image', label: 'Image 4L Support', type: 'image' },
      { key: 'support_material_title', label: 'Titre Dons Matériels', type: 'text' },
      { key: 'support_material_desc', label: 'Description Dons Matériels', type: 'textarea' },
      { key: 'leetchi_link', label: 'Lien Cagnotte Leetchi', type: 'text' },
      { key: 'support_cta_title', label: 'Titre CTA Support', type: 'text' },
      { key: 'support_cta_desc', label: 'Description CTA Support', type: 'textarea' },
    ]
  },
  {
    id: 'galerie',
    label: 'Galerie Photo',
    fields: [] // Custom rendering
  }
];

export default function AdminSettingsModal({ isOpen, onClose }: AdminSettingsModalProps) {
  const { content, updateContent } = useSiteContent();
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  if (!isOpen) return null;

  const activeFields = TABS.find(t => t.id === activeTab)?.fields || [];

  const handleValueChange = (key: string, value: string) => {
    setLocalValues(prev => ({ ...prev, [key]: value }));
    setSaveSuccess(false);
  };

  const getValue = (key: string) => {
    return localValues[key] !== undefined ? localValues[key] : (content[key] || '');
  };

  const hasUnsavedChanges = (tabId: string) => {
    const tabFields = TABS.find(t => t.id === tabId)?.fields || [];
    return tabFields.some(f => localValues[f.key] !== undefined && localValues[f.key] !== (content[f.key] || ''));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const fileInput = e.target.files?.[0];
    if (!fileInput) return;

    setUploadingKey(key);
    try {
      let file = fileInput;
      if (file.type.startsWith('image/')) {
        const compressionOptions = {
          maxSizeMB: 0.5,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          initialQuality: 0.8,
          alwaysKeepResolution: false
        };
        try {
          file = await imageCompression(file, compressionOptions);
        } catch (error) {
          console.warn('Compression failed, using original:', error);
        }
      }

      const storageRef = ref(storage, `site-content/${key}_${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // Delete old image if it's in Firebase Storage
      const oldValue = getValue(key);
      if (oldValue && oldValue.includes('firebasestorage.googleapis.com')) {
        try {
          const oldStorageRef = ref(storage, oldValue);
          await deleteObject(oldStorageRef);
        } catch (error) {
          console.error('Error deleting old image:', error);
        }
      }

      handleValueChange(key, downloadURL);
    } catch (error) {
      console.error('Error uploading file:', error);
      handleFirestoreError(error, OperationType.CREATE, 'site-content');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      for (const [key, value] of Object.entries(localValues)) {
        await updateContent(key, value);
      }
      setLocalValues({});
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving content:", error);
      handleFirestoreError(error, OperationType.UPDATE, 'siteContent');
    } finally {
      setIsSaving(false);
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'image': return <ImageIcon size={16} className="text-dark-gray/40" />;
      case 'textarea': return <AlignLeft size={16} className="text-dark-gray/40" />;
      default: return <Type size={16} className="text-dark-gray/40" />;
    }
  };

  const handleClose = async () => {
    if (Object.keys(localValues).length > 0) {
      await handleSave();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-dark-gray/80 backdrop-blur-sm" onClick={handleClose}></div>
      
      <div className="relative w-full max-w-5xl h-[90vh] md:h-[85vh] bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gold/20">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-paper border-b md:border-b-0 md:border-r border-dark-gray/10 flex flex-col shrink-0">
          <div className="p-4 md:p-6 border-b border-dark-gray/10 hidden md:block">
            <h2 className="font-display font-bold text-xl text-dark-gray uppercase tracking-widest">Paramètres</h2>
            <p className="text-xs text-dark-gray/50 mt-1">Gestion du contenu</p>
          </div>
          
          <div className="overflow-x-auto md:overflow-y-auto py-2 md:py-4 no-scrollbar">
            <nav className="flex md:flex-col space-x-2 md:space-x-0 md:space-y-1 px-3 min-w-max md:min-w-0">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap md:whitespace-normal text-left px-4 py-2 md:py-3 rounded-xl text-[10px] md:text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-between gap-2 ${
                    activeTab === tab.id 
                      ? 'bg-gold text-dark-gray shadow-sm' 
                      : 'text-dark-gray/60 hover:bg-dark-gray/5 hover:text-dark-gray'
                  }`}
                >
                  <span>{tab.label}</span>
                  {hasUnsavedChanges(tab.id) && (
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" title="Modifications non enregistrées"></span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-full bg-white">
          <div className="flex items-center justify-between p-6 border-b border-dark-gray/10">
            <h3 className="font-display font-bold text-2xl text-dark-gray uppercase flex items-center gap-3">
              {TABS.find(t => t.id === activeTab)?.label}
              {hasUnsavedChanges(activeTab) && (
                <span className="text-[10px] bg-red-100 text-red-600 px-2 py-1 rounded-full font-bold tracking-widest">
                  MODIFIÉ
                </span>
              )}
            </h3>
            <button 
              onClick={handleClose}
              className="p-2 rounded-full hover:bg-dark-gray/5 text-dark-gray/50 hover:text-dark-gray transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 sm:p-8">
            {activeTab === 'galerie' ? (
              <GalleryAdmin />
            ) : (
              <div className="max-w-3xl space-y-8">
                {activeFields.map(field => (
                  <div key={field.key} className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-bold text-dark-gray uppercase tracking-widest">
                      {getIconForType(field.type)}
                      <span>{field.label}</span>
                    </label>
                    
                    {field.type === 'textarea' ? (
                      <textarea
                        value={getValue(field.key)}
                        onChange={(e) => handleValueChange(field.key, e.target.value)}
                        className="w-full min-h-[120px] p-4 bg-paper border border-dark-gray/10 rounded-xl focus:ring-2 focus:ring-gold focus:border-transparent outline-none transition-all resize-y text-dark-gray"
                        placeholder={`Entrez ${field.label.toLowerCase()}...`}
                      />
                    ) : (
                      <div className="relative flex flex-col space-y-3">
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            value={getValue(field.key)}
                            onChange={(e) => handleValueChange(field.key, e.target.value)}
                            className="flex-1 p-4 bg-paper border border-dark-gray/10 rounded-xl focus:ring-2 focus:ring-gold focus:border-transparent outline-none transition-all text-dark-gray"
                            placeholder={field.type === 'image' ? "Collez l'URL de l'image ici..." : `Entrez ${field.label.toLowerCase()}...`}
                          />
                          {field.type === 'image' && (
                            <>
                              <button
                                onClick={() => fileInputRefs.current[field.key]?.click()}
                                disabled={uploadingKey === field.key}
                                className="px-4 bg-paper border border-dark-gray/10 rounded-xl hover:border-gold transition-all flex items-center justify-center text-dark-gray disabled:opacity-50"
                                title="Télécharger depuis l'ordinateur"
                              >
                                {uploadingKey === field.key ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                              </button>
                              <input
                                type="file"
                                ref={el => { fileInputRefs.current[field.key] = el; }}
                                onChange={(e) => handleFileUpload(e, field.key)}
                                className="hidden"
                                accept="image/*"
                              />
                            </>
                          )}
                        </div>
                        
                        {field.type === 'image' && getValue(field.key) && (
                          <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-dark-gray/10 bg-dark-gray/5">
                            <SafeImage 
                              src={getValue(field.key)} 
                              alt="Preview" 
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 border-t border-dark-gray/10 bg-paper flex justify-end items-center space-x-4">
            {saveSuccess ? (
              <span className="flex items-center space-x-2 text-sm font-bold text-green-600 uppercase tracking-widest">
                <CheckCircle2 size={18} />
                <span>Enregistré avec succès !</span>
              </span>
            ) : (
              <span className="text-xs text-dark-gray/50 italic">
                {Object.keys(localValues).length > 0 ? 'Modifications non enregistrées' : 'À jour'}
              </span>
            )}
            <button
              onClick={handleSave}
              disabled={isSaving || Object.keys(localValues).length === 0}
              className={`flex items-center space-x-2 px-6 py-3 rounded-full font-bold text-sm uppercase tracking-widest transition-all ${
                Object.keys(localValues).length > 0
                  ? 'bg-gold text-dark-gray hover:bg-dark-gray hover:text-white shadow-lg'
                  : 'bg-dark-gray/10 text-dark-gray/40 cursor-not-allowed'
              }`}
            >
              <Save size={18} />
              <span>{isSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

