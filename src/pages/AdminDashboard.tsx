import React, { useState, useEffect } from 'react';
import { useAdmin } from '../AdminContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, deleteDoc, doc, writeBatch, getDocs } from 'firebase/firestore';
import { MapPin, Trash2, Loader2, Clock, Navigation, Image as ImageIcon, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TrackingPoint {
  id: string;
  lat: number;
  lng: number;
  timestamp: number;
  userId: string;
}

export default function AdminDashboard() {
  const { logout } = useAdmin();
  const [trackingPoints, setTrackingPoints] = useState<TrackingPoint[]>([]);
  const [galleryStats, setGalleryStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [showConfirmDeleteAll, setShowConfirmDeleteAll] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'tracking'),
      orderBy('timestamp', 'desc'),
      limit(50) // Show more in admin for management
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const points: TrackingPoint[] = [];
      snapshot.forEach((doc) => {
        points.push({ id: doc.id, ...doc.data() } as TrackingPoint);
      });
      setTrackingPoints(points);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tracking');
      setLoading(false);
    });

    // Fetch gallery stats
    const photosQ = query(collection(db, 'photos'));
    const unsubscribePhotos = onSnapshot(photosQ, (snapshot) => {
      const stats: Record<string, number> = {};
      snapshot.forEach((doc) => {
        const data = doc.data();
        const gId = data.galleryId || 'unknown';
        stats[gId] = (stats[gId] || 0) + 1;
      });
      setGalleryStats(stats);
    }, (error) => {
      console.error('Error fetching gallery stats:', error);
      handleFirestoreError(error, OperationType.LIST, 'photos');
    });

    return () => {
      unsubscribe();
      unsubscribePhotos();
    };
  }, []);

  const handleDeletePoint = async (id: string) => {
    setIsDeleting(id);
    try {
      await deleteDoc(doc(db, 'tracking', id));
    } catch (error) {
      console.error("Error deleting tracking point:", error);
      handleFirestoreError(error, OperationType.DELETE, 'tracking');
    } finally {
      setIsDeleting(null);
    }
  };

  const handleDeleteAll = async () => {
    setLoading(true);
    setShowConfirmDeleteAll(false);
    try {
      const q = query(collection(db, 'tracking'));
      const snapshot = await getDocs(q);
      const batch = writeBatch(db);
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
    } catch (error) {
      console.error("Error deleting all points:", error);
      handleFirestoreError(error, OperationType.DELETE, 'tracking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 sm:pt-32 pb-24 min-h-screen bg-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Main Admin Card */}
        <div className="bg-white rounded-3xl sm:rounded-[2rem] p-6 sm:p-12 shadow-xl border border-gold/20">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-dark-gray uppercase mb-4 sm:mb-8">
            Paramètres & <span className="text-gold italic">Administration</span>
          </h1>
          <p className="text-dark-gray/60 text-sm sm:text-base mb-6 sm:mb-8">
            Bienvenue dans l'espace d'administration. Vous pouvez activer le mode d'édition visuelle sur chaque page grâce à la barre d'administration en bas de l'écran. 
            Cela vous permet de modifier les textes, les images et les galeries directement sur le site.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              onClick={logout}
              className="w-full sm:w-auto px-8 py-4 bg-dark-gray text-white font-bold rounded-full hover:bg-gold hover:text-dark-gray transition-all uppercase tracking-widest text-[10px] sm:text-xs"
            >
              Se déconnecter
            </button>
            <Link
              to="/photos"
              className="w-full sm:w-auto px-8 py-4 bg-gold text-dark-gray font-bold rounded-full hover:bg-dark-gray hover:text-white transition-all uppercase tracking-widest text-[10px] sm:text-xs flex items-center justify-center gap-2"
            >
              Gérer les Photos <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Gallery Summary */}
        <div className="bg-white rounded-3xl sm:rounded-[2rem] p-6 sm:p-12 shadow-xl border border-gold/20">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-dark-gray uppercase flex items-center gap-3 mb-6 sm:mb-8">
            <ImageIcon className="text-gold" size={24} />
            Résumé des <span className="text-gold italic">Galeries</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              { id: 'barbiades', name: 'Les Barbiades' },
              { id: 'espagne', name: 'Traversée de l\'Espagne' },
              { id: 'marrakech', name: 'Arrivée à Marrakech' },
              { id: 'sponsors', name: 'Nos Sponsors' }
            ].map((gallery) => (
              <div key={gallery.id} className="bg-paper p-5 sm:p-6 rounded-2xl border border-dark-gray/5 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-dark-gray text-sm sm:text-base">{gallery.name}</h4>
                  <p className="text-[10px] text-dark-gray/40 uppercase tracking-widest mt-1">
                    {galleryStats[gallery.id] || 0} Photos
                  </p>
                </div>
                <Link 
                  to="/photos" 
                  className="w-10 h-10 rounded-full bg-white text-gold flex items-center justify-center hover:bg-gold hover:text-white transition-all shadow-sm shrink-0"
                >
                  <ChevronRight size={20} />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* GPS Tracking Management */}
        <div className="bg-white rounded-3xl sm:rounded-[2rem] p-6 sm:p-12 shadow-xl border border-gold/20">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 sm:mb-8 gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-dark-gray uppercase flex items-center gap-3">
                <Navigation className="text-gold" size={24} />
                Gestion du <span className="text-gold italic">Tracé GPS</span>
              </h2>
              <p className="text-dark-gray/60 text-sm sm:text-base mt-2">Gérez les points de localisation enregistrés pour la carte en direct.</p>
            </div>
            
            {trackingPoints.length > 0 && (
              <div className="flex items-center gap-4 w-full lg:w-auto">
                {showConfirmDeleteAll ? (
                  <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 w-full lg:w-auto justify-end">
                    <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Confirmer ?</span>
                    <button
                      onClick={handleDeleteAll}
                      className="px-5 py-2.5 bg-red-600 text-white font-bold rounded-full hover:bg-red-700 transition-all text-[10px] uppercase tracking-widest"
                    >
                      Oui
                    </button>
                    <button
                      onClick={() => setShowConfirmDeleteAll(false)}
                      className="px-5 py-2.5 bg-dark-gray/10 text-dark-gray font-bold rounded-full hover:bg-dark-gray/20 transition-all text-[10px] uppercase tracking-widest"
                    >
                      Non
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowConfirmDeleteAll(true)}
                    className="flex items-center justify-center gap-2 w-full lg:w-auto px-6 py-3.5 bg-red-50 text-red-600 font-bold rounded-full hover:bg-red-600 hover:text-white transition-all text-[10px] uppercase tracking-widest"
                  >
                    <Trash2 size={16} />
                    Tout supprimer
                  </button>
                )}
              </div>
            )}
          </div>


          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-gold" size={32} />
            </div>
          ) : trackingPoints.length === 0 ? (
            <div className="text-center py-12 bg-paper rounded-2xl border-2 border-dashed border-dark-gray/10">
              <MapPin className="mx-auto text-dark-gray/20 mb-4" size={48} />
              <p className="text-dark-gray/40 font-bold">Aucun point de tracé enregistré.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-dark-gray/5">
                    <th className="pb-4 font-display text-xs uppercase tracking-widest text-dark-gray/40">Date & Heure</th>
                    <th className="pb-4 font-display text-xs uppercase tracking-widest text-dark-gray/40">Coordonnées</th>
                    <th className="pb-4 font-display text-xs uppercase tracking-widest text-dark-gray/40 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-gray/5">
                  {trackingPoints.map((point) => (
                    <tr key={point.id} className="group">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <Clock size={16} className="text-gold" />
                          <span className="text-sm font-medium text-dark-gray">
                            {new Date(point.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <MapPin size={16} className="text-dark-gray/40" />
                          <span className="text-sm font-mono text-dark-gray/60">
                            {point.lat.toFixed(6)}, {point.lng.toFixed(6)}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() => handleDeletePoint(point.id)}
                          disabled={isDeleting === point.id}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
                          title="Supprimer ce point"
                        >
                          {isDeleting === point.id ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
