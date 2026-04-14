import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, MapPin, Calendar, Zap, PlusCircle, Filter, ArrowUpDown, X, ChevronLeft, ChevronRight, Edit2, Trash2, Save, Map as MapIcon, Navigation, Loader2 } from 'lucide-react';
import { Stage } from '../types';
import { useAdmin } from '../AdminContext';
import { SafeImage } from './SafeImage';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';

interface TimelineProps {
  stages: Stage[];
}

export default function Timeline({ stages }: TimelineProps) {
  const [showAdmin, setShowAdmin] = useState(false);
  const [editingStage, setEditingStage] = useState<Stage | null>(null);
  const [viewMode, setViewMode] = useState<'feed' | 'gallery'>('feed');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('asc');
  const [filterLocation, setFilterLocation] = useState<string>('all');
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const { isAdminMode, isEditMode } = useAdmin();

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formLat, setFormLat] = useState('');
  const [formLng, setFormLng] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setFormTitle('');
    setFormDate('');
    setFormLocation('');
    setFormDescription('');
    setFormLat('');
    setFormLng('');
    setFormImageUrl('');
    setEditingStage(null);
  };

  const handleEdit = (stage: Stage) => {
    setEditingStage(stage);
    setFormTitle(stage.title);
    setFormDate(stage.date);
    setFormLocation(stage.location);
    setFormDescription(stage.description);
    setFormLat(stage.coordinates?.lat.toString() || '');
    setFormLng(stage.coordinates?.lng.toString() || '');
    setFormImageUrl(stage.imageUrl || '');
    setShowAdmin(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminMode) return;

    setIsSaving(true);
    const stageData = {
      title: formTitle,
      date: formDate,
      location: formLocation,
      description: formDescription,
      imageUrl: formImageUrl,
      timestamp: editingStage ? editingStage.timestamp : Date.now(),
      coordinates: formLat && formLng ? {
        lat: parseFloat(formLat),
        lng: parseFloat(formLng)
      } : undefined
    };

    try {
      if (editingStage) {
        await updateDoc(doc(db, 'stages', editingStage.id), stageData);
      } else {
        await addDoc(collection(db, 'stages'), stageData);
      }
      resetForm();
      setShowAdmin(false);
    } catch (error) {
      console.error("Error saving stage:", error);
      handleFirestoreError(error, editingStage ? OperationType.UPDATE : OperationType.CREATE, 'stages');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdminMode) return;
    try {
      await deleteDoc(doc(db, 'stages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'stages');
    }
  };

  const uniqueLocations = useMemo(() => {
    return Array.from(new Set(stages.map(s => s.location).filter(Boolean))).sort();
  }, [stages]);

  const filteredAndSortedStages = useMemo(() => {
    return [...stages]
      .filter(stage => filterLocation === 'all' || stage.location === filterLocation)
      .sort((a, b) => {
        if (sortOrder === 'desc') {
          return b.timestamp - a.timestamp;
        } else {
          return a.timestamp - b.timestamp;
        }
      });
  }, [stages, filterLocation, sortOrder]);

  const galleryStages = useMemo(() => {
    return filteredAndSortedStages.filter(s => s.imageUrl);
  }, [filteredAndSortedStages]);

  const currentAlbum = useMemo(() => {
    if (!selectedStage) return [];
    return [selectedStage.imageUrl, ...(selectedStage.gallery || [])].filter(Boolean) as string[];
  }, [selectedStage]);

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentAlbum.length === 0) return;
    setSelectedImageIndex((prev) => (prev + 1) % currentAlbum.length);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentAlbum.length === 0) return;
    setSelectedImageIndex((prev) => (prev - 1 + currentAlbum.length) % currentAlbum.length);
  };

  const openLightbox = (stage: Stage) => {
    setSelectedStage(stage);
    setSelectedImageIndex(0);
  };

  return (
    <section id="suivi" className="py-24 bg-paper relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-20 gap-8">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center space-x-2 px-3 py-1 bg-gold/10 text-gold rounded-full text-xs font-bold uppercase tracking-widest mb-4"
            >
              <Zap size={12} className="fill-current" />
              <span>Résonance Digitale Active</span>
            </motion.div>
            <h2 className="font-display text-4xl md:text-6xl font-bold text-dark-gray mb-6">
              Suivi en <span className="text-gold italic">Direct</span>
            </h2>
            <p className="text-dark-gray/60 text-lg">
              Documentation immersive : suivez la préparation et l'expédition au jour le jour.
            </p>
          </div>
          
          <div className="flex flex-col items-start md:items-end gap-4">
            <div className="flex bg-white/50 backdrop-blur-sm p-1 rounded-full border border-dark-gray/5">
              <button 
                onClick={() => setViewMode('feed')}
                className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${viewMode === 'feed' ? 'bg-dark-gray text-white shadow-lg' : 'text-dark-gray/40 hover:text-dark-gray'}`}
              >
                Fil d'actualité
              </button>
              <button 
                onClick={() => setViewMode('gallery')}
                className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${viewMode === 'gallery' ? 'bg-dark-gray text-white shadow-lg' : 'text-dark-gray/40 hover:text-dark-gray'}`}
              >
                Galerie Photo
              </button>
            </div>

            {isEditMode && (
              <button 
                onClick={() => setShowAdmin(!showAdmin)}
                className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-dark-gray/40 hover:text-gold transition-colors"
              >
                <PlusCircle size={16} />
                <span>{showAdmin ? "Fermer l'ajout" : "Ajouter une étape"}</span>
              </button>
            )}
          </div>
        </div>

        {isEditMode && showAdmin && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16 p-8 bg-white rounded-[2rem] shadow-xl border border-gold/20"
          >
            <h3 className="text-2xl font-bold text-dark-gray mb-6 flex items-center gap-2">
              <PlusCircle className="text-gold" />
              {editingStage ? "Modifier l'étape" : "Ajouter une étape au journal de bord"}
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-dark-gray mb-1">Titre</label>
                  <input 
                    type="text" 
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    required
                    placeholder="Ex: Départ vers Biarritz"
                    className="w-full px-4 py-2 rounded-xl border border-dark-gray/10 focus:border-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-gray mb-1">Date</label>
                  <input 
                    type="text" 
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                    placeholder="Ex: 15 Février 2027"
                    className="w-full px-4 py-2 rounded-xl border border-dark-gray/10 focus:border-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-gray mb-1">Localisation (Texte)</label>
                  <input 
                    type="text" 
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    required
                    placeholder="Ex: Biarritz, France"
                    className="w-full px-4 py-2 rounded-xl border border-dark-gray/10 focus:border-gold outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-bold text-dark-gray mb-1">Latitude</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        step="any"
                        value={formLat}
                        onChange={(e) => setFormLat(e.target.value)}
                        required
                        placeholder="Ex: 43.4832"
                        className="w-full px-4 py-2 rounded-xl border border-dark-gray/10 focus:border-gold outline-none"
                      />
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-bold text-dark-gray mb-1">Longitude</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        step="any"
                        value={formLng}
                        onChange={(e) => setFormLng(e.target.value)}
                        required
                        placeholder="Ex: -1.5586"
                        className="w-full px-4 py-2 rounded-xl border border-dark-gray/10 focus:border-gold outline-none"
                      />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <button 
                      type="button"
                      onClick={() => {
                        if ("geolocation" in navigator) {
                          navigator.geolocation.getCurrentPosition((pos) => {
                            setFormLat(pos.coords.latitude.toString());
                            setFormLng(pos.coords.longitude.toString());
                          });
                        }
                      }}
                      className="w-full py-2 bg-gold/10 text-gold font-bold rounded-xl hover:bg-gold hover:text-dark-gray transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Navigation size={16} />
                      Utiliser ma position actuelle
                    </button>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-dark-gray mb-1">Description</label>
                  <textarea 
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    required
                    rows={4}
                    placeholder="Racontez votre étape..."
                    className="w-full px-4 py-2 rounded-xl border border-dark-gray/10 focus:border-gold outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-gray mb-1">URL de l'image</label>
                  <input 
                    type="url" 
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-4 py-2 rounded-xl border border-dark-gray/10 focus:border-gold outline-none"
                  />
                </div>
                <div className="flex gap-4 pt-2">
                  <button 
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 bg-gold text-dark-gray font-bold py-3 rounded-xl hover:bg-dark-gray hover:text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    {editingStage ? "Enregistrer" : "Publier l'étape"}
                  </button>
                  <button 
                    type="button"
                    onClick={() => { resetForm(); setShowAdmin(false); }}
                    className="px-6 py-3 border border-dark-gray/10 text-dark-gray/60 font-bold rounded-xl hover:bg-gray-50 transition-all"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        )}

        {/* Filters and Sorting */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12 bg-white p-4 rounded-2xl shadow-sm border border-dark-gray/5">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <div className="flex items-center space-x-3 w-full sm:w-auto bg-paper px-4 py-2 rounded-xl">
              <ArrowUpDown size={16} className="text-dark-gray/40" />
              <label htmlFor="sortOrder" className="sr-only">Trier par date</label>
              <select
                id="sortOrder"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'desc' | 'asc')}
                className="bg-transparent border-none text-sm font-bold text-dark-gray focus:ring-0 outline-none w-full sm:w-auto cursor-pointer"
              >
                <option value="asc">Plus ancien d'abord</option>
                <option value="desc">Plus récent d'abord</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-3 w-full sm:w-auto bg-paper px-4 py-2 rounded-xl">
              <Filter size={16} className="text-dark-gray/40" />
              <label htmlFor="filterLocation" className="sr-only">Filtrer par lieu</label>
              <select
                id="filterLocation"
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                className="bg-transparent border-none text-sm font-bold text-dark-gray focus:ring-0 outline-none w-full sm:w-auto cursor-pointer"
              >
                <option value="all">Tous les lieux</option>
                {uniqueLocations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="text-xs font-bold text-dark-gray/40 uppercase tracking-widest">
            {filteredAndSortedStages.length} étape{filteredAndSortedStages.length !== 1 ? 's' : ''}
          </div>
        </div>

        {viewMode === 'feed' ? (
          <div className="space-y-12">
            {filteredAndSortedStages.map((stage, index) => (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-dark-gray/5 flex flex-col md:flex-row gap-8"
              >
                <div className="w-full md:w-1/3 aspect-video md:aspect-square rounded-2xl overflow-hidden bg-paper">
                  <SafeImage 
                    src={stage.imageUrl || ''} 
                    alt={stage.title} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-center relative">
                  {isEditMode && (
                    <div className="absolute top-2 right-2 flex gap-2 z-20">
                      <button 
                        onClick={() => handleEdit(stage)}
                        className="p-2.5 bg-gold text-dark-gray rounded-full shadow-lg hover:bg-dark-gray hover:text-white transition-all"
                        title="Modifier"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(stage.id)}
                        className="p-2.5 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all"
                        title="Supprimer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center text-gold font-bold text-xs uppercase tracking-widest mb-4 gap-y-2">
                    <span className="flex items-center"><MapPin size={14} className="mr-1.5" />{stage.location || 'Localisation'}</span>
                    <span className="mx-2 text-dark-gray/20 hidden sm:inline">|</span>
                    <span className="flex items-center"><Calendar size={14} className="mr-1.5" />{stage.date}</span>
                    {stage.coordinates && (
                      <>
                        <span className="mx-2 text-dark-gray/20 hidden sm:inline">|</span>
                        <span className="flex items-center"><MapIcon size={14} className="mr-1.5" />{stage.coordinates.lat.toFixed(4)}, {stage.coordinates.lng.toFixed(4)}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-3xl font-bold text-dark-gray mb-4 uppercase tracking-tight">{stage.title}</h3>
                  <p className="text-dark-gray/70 leading-relaxed font-medium">{stage.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {galleryStages.map((stage) => {
              const albumSize = [stage.imageUrl, ...(stage.gallery || [])].filter(Boolean).length;
              return (
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  onClick={() => openLightbox(stage)}
                  className="group relative rounded-3xl overflow-hidden aspect-square bg-white shadow-xl cursor-pointer"
                >
                  <SafeImage 
                    src={stage.imageUrl || ''} 
                    alt={stage.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {albumSize > 1 && (
                    <div className="absolute top-4 right-4 bg-dark-gray/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-bold flex items-center">
                      <Camera size={14} className="mr-1.5" />
                      {albumSize} photos
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-gray/90 via-dark-gray/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                      <div className="flex items-center text-gold font-bold text-xs uppercase tracking-widest mb-2">
                        <MapPin size={12} className="mr-1" />
                        {stage.location}
                      </div>
                      <h4 className="text-white font-bold text-xl mb-2 uppercase tracking-tight">{stage.title}</h4>
                      <p className="text-white/70 text-sm line-clamp-2 font-medium">{stage.description}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedStage && currentAlbum.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStage(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-dark-gray/95 backdrop-blur-md p-4 sm:p-8"
          >
            <button 
              onClick={() => setSelectedStage(null)}
              className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-[110] bg-dark-gray/50 p-2 rounded-full"
            >
              <X size={32} />
            </button>

            {currentAlbum.length > 1 && (
              <>
                <button 
                  onClick={handlePrevImage}
                  className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-[110] bg-dark-gray/50 p-3 rounded-full hover:bg-gold hover:text-dark-gray"
                >
                  <ChevronLeft size={32} />
                </button>
                <button 
                  onClick={handleNextImage}
                  className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-[110] bg-dark-gray/50 p-3 rounded-full hover:bg-gold hover:text-dark-gray"
                >
                  <ChevronRight size={32} />
                </button>
              </>
            )}

            <div 
              className="relative w-full max-w-6xl max-h-full flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                key={selectedStage.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="relative w-full flex flex-col items-center"
              >
                <div className="relative w-full max-h-[60vh] flex justify-center">
                  <SafeImage 
                    src={currentAlbum[selectedImageIndex]} 
                    alt={`${selectedStage.title} - Photo ${selectedImageIndex + 1}`} 
                    className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-2xl transition-all duration-300"
                  />
                </div>

                {currentAlbum.length > 1 && (
                  <div className="mt-6 flex space-x-3 overflow-x-auto max-w-3xl w-full justify-center px-4">
                    {currentAlbum.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => { e.stopPropagation(); setSelectedImageIndex(idx); }}
                        className={`relative h-16 w-24 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${selectedImageIndex === idx ? 'border-gold opacity-100 scale-105 shadow-lg shadow-gold/20' : 'border-transparent opacity-50 hover:opacity-100'}`}
                      >
                        <SafeImage src={img} alt={`Miniature ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
                
                <div className="mt-6 text-center max-w-3xl bg-dark-gray/50 p-6 rounded-2xl backdrop-blur-sm border border-white/10">
                  <div className="flex items-center justify-center text-gold font-bold text-sm uppercase tracking-widest mb-3">
                    <MapPin size={16} className="mr-1.5" />
                    {selectedStage.location}
                    <span className="mx-3 text-white/20">|</span>
                    <Calendar size={16} className="mr-1.5" />
                    {selectedStage.date}
                  </div>
                  <h3 className="text-3xl font-display font-bold text-white mb-4">{selectedStage.title}</h3>
                  <p className="text-white/80 text-lg leading-relaxed">{selectedStage.description}</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
