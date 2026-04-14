import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Stage, TrackingPoint } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Navigation, Loader2, Map as MapIcon, Trash2, Plus, History, X, ChevronDown, ChevronUp, Edit3, Check, MapPin } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { SafeImage } from './SafeImage';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, query, orderBy, limit, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';

// Fix for default marker icon in Leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const UserIcon = L.divIcon({
  className: 'custom-user-icon',
  html: `
    <div class="relative flex items-center justify-center">
      <div class="absolute w-4 h-4 bg-blue-500 rounded-full animate-ping opacity-75"></div>
      <div class="w-4 h-4 bg-blue-600 rounded-full border-2 border-white"></div>
    </div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LiveMapProps {
  stages: Stage[];
}

// Component to handle map centering when user location is found
const RecenterButton: React.FC<{ position: [number, number] }> = ({ position }) => {
  const map = useMap();
  return (
    <button
      onClick={() => map.setView(position, 13)}
      className="absolute bottom-4 right-4 z-[1000] bg-white p-3 rounded-full shadow-lg hover:bg-gray-100 transition-colors border-2 border-gold/20"
      title="Ma position"
    >
      <Navigation size={20} className="text-gold" />
    </button>
  );
};

const MapInstance: React.FC<{ points: [number, number][] }> = ({ points }) => {
  const map = useMap();
  const [hasFitted, setHasFitted] = useState(false);

  useEffect(() => {
    (window as any).leafletMap = map;
    
    // Fit bounds only once when points are available to show the whole route
    if (points.length > 0 && !hasFitted) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 6 });
      setHasFitted(true);
    }

    // Emit events when map is being manipulated to hide UI elements
    const handleStart = () => window.dispatchEvent(new CustomEvent('map-active', { detail: true }));
    const handleEnd = () => window.dispatchEvent(new CustomEvent('map-active', { detail: false }));

    map.on('movestart', handleStart);
    map.on('moveend', handleEnd);
    map.on('zoomstart', handleStart);
    map.on('zoomend', handleEnd);

    return () => {
      map.off('movestart', handleStart);
      map.off('moveend', handleEnd);
      map.off('zoomstart', handleStart);
      map.off('zoomend', handleEnd);
    };
  }, [map, points, hasFitted]);
  return null;
};

const LiveMap: React.FC<LiveMapProps> = ({ stages }) => {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [trackingPoints, setTrackingPoints] = useState<TrackingPoint[]>([]);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [pointLabel, setPointLabel] = useState('');
  const [editingPointId, setEditingPointId] = useState<string | null>(null);
  const [editLabelValue, setEditLabelValue] = useState('');
  const { isAdminMode } = useAdmin();

  // Fetch tracking points
  useEffect(() => {
    const q = query(
      collection(db, 'tracking'),
      orderBy('timestamp', 'desc'),
      limit(30) // Get last 30 points as requested
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const points: TrackingPoint[] = [];
      snapshot.forEach((doc) => {
        points.push({ id: doc.id, ...doc.data() } as TrackingPoint);
      });
      // Sort by timestamp ascending for the polyline
      setTrackingPoints(points.sort((a, b) => a.timestamp - b.timestamp));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tracking');
    });

    return () => unsubscribe();
  }, []);

  const getCityFromCoords = async (lat: number, lng: number): Promise<string> => {
    try {
      // OpenStreetMap Nominatim API (free for low volume)
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`);
      const data = await response.json();
      if (data.address) {
        // Prefer city, then town, then village
        return data.address.city || data.address.town || data.address.village || 'Arrêt ponctuel';
      }
      return 'Arrêt ponctuel';
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return 'Arrêt ponctuel';
    }
  };

  const saveLocationToDb = async (lat: number, lng: number, label?: string) => {
    if (!auth.currentUser || !isAdminMode) return;
    
    setIsSavingLocation(true);
    try {
      let finalLabel = label || pointLabel;
      
      // If no label provided, try to get city name
      if (!finalLabel) {
        finalLabel = await getCityFromCoords(lat, lng);
      }

      await addDoc(collection(db, 'tracking'), {
        lat,
        lng,
        timestamp: Date.now(),
        userId: auth.currentUser.uid,
        label: finalLabel
      });
      setPointLabel('');
    } catch (error) {
      console.error("Error saving tracking point:", error);
      handleFirestoreError(error, OperationType.CREATE, 'tracking');
    } finally {
      setIsSavingLocation(false);
    }
  };

  const handleDeletePoint = async (id: string) => {
    if (!isAdminMode) return;
    try {
      await deleteDoc(doc(db, 'tracking', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'tracking');
    }
  };

  const handleUpdateLabel = async (id: string) => {
    if (!isAdminMode || !editLabelValue.trim()) return;
    try {
      await updateDoc(doc(db, 'tracking', id), {
        label: editLabelValue
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'tracking');
    } finally {
      setEditingPointId(null);
    }
  };

  const requestLocation = (withLabel: boolean = false) => {
    if ("geolocation" in navigator) {
      if (isAdminMode) {
        setIsSavingLocation(true);
      }
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          setLocationError(null);
          
          // Automatically save to DB if admin
          if (isAdminMode) {
            await saveLocationToDb(latitude, longitude, withLabel ? pointLabel : undefined);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationError("Impossible d'accéder à votre position.");
          setIsSavingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    } else {
      setLocationError("La géolocalisation n'est pas supportée par votre navigateur.");
    }
  };

  const validStages = [...stages]
    .filter(s => s.coordinates)
    .sort((a, b) => a.timestamp - b.timestamp);
  
  const stagePositions = validStages.map(s => [s.coordinates!.lat, s.coordinates!.lng] as [number, number]);
  const trailPositions = trackingPoints.map(p => [p.lat, p.lng] as [number, number]);
  
  // Center map on the last tracking point, or last stage, or default
  const center = trailPositions.length > 0
    ? trailPositions[trailPositions.length - 1]
    : stagePositions.length > 0 
      ? stagePositions[stagePositions.length - 1] 
      : [31.7917, -7.0926] as [number, number];

  return (
    <div id="tracking" className="w-full">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-6"
        >
          {isAdminMode && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <div className="relative flex-1 max-w-md mx-auto sm:mx-0">
                  <input 
                    type="text" 
                    value={pointLabel}
                    onChange={(e) => setPointLabel(e.target.value)}
                    placeholder="Nom du point (ex: Position 1 Toulouse)"
                    className="w-full px-6 py-3 rounded-full border-2 border-gold/20 focus:border-gold outline-none text-sm pr-12"
                  />
                  <button 
                    onClick={() => requestLocation(true)}
                    disabled={isSavingLocation}
                    className="absolute right-1 top-1/2 -translate-y-1/2 p-3 text-gold hover:text-dark-gray transition-colors disabled:opacity-50"
                  >
                    {isSavingLocation ? <Loader2 className="animate-spin" size={22} /> : <Plus size={22} />}
                  </button>
                </div>
                
                <button 
                  onClick={() => setShowAdminPanel(!showAdminPanel)}
                  className="px-6 py-3 bg-dark-gray text-white font-bold rounded-full hover:bg-gold hover:text-dark-gray transition-all text-sm flex items-center justify-center gap-2"
                >
                  <History size={16} />
                  {showAdminPanel ? "Masquer l'historique" : "Gérer les points"}
                </button>
              </div>

              <AnimatePresence>
                {showAdminPanel && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-white rounded-2xl shadow-lg border border-gold/20 overflow-hidden"
                  >
                    <div className="p-4 border-b border-dark-gray/5 bg-paper flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-widest text-dark-gray/60">
                        Points de passage ({trackingPoints.length}/30)
                      </span>
                      <button onClick={() => setShowAdminPanel(false)} className="text-dark-gray/40 hover:text-dark-gray">
                        <X size={16} />
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {trackingPoints.length === 0 ? (
                        <p className="py-8 text-sm text-dark-gray/40 italic">Aucun point enregistré</p>
                      ) : (
                        <div className="divide-y divide-dark-gray/5">
                          {[...trackingPoints].reverse().map((point) => (
                            <div key={point.id} className="p-3 flex items-center justify-between hover:bg-dark-gray/5 transition-colors">
                              <div className="text-left flex-1 mr-4">
                                {editingPointId === point.id ? (
                                  <div className="flex items-center gap-2">
                                    <input 
                                      type="text"
                                      value={editLabelValue}
                                      onChange={(e) => setEditLabelValue(e.target.value)}
                                      className="flex-1 px-3 py-1 text-sm border border-gold rounded-lg outline-none"
                                      autoFocus
                                    />
                                    <button 
                                      onClick={() => handleUpdateLabel(point.id)}
                                      className="p-1 text-green-500 hover:bg-green-50 rounded"
                                    >
                                      <Check size={16} />
                                    </button>
                                    <button 
                                      onClick={() => setEditingPointId(null)}
                                      className="p-1 text-red-400 hover:bg-red-50 rounded"
                                    >
                                      <X size={16} />
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <p className="text-sm font-bold text-dark-gray">{point.label || 'Sans nom'}</p>
                                      <button 
                                        onClick={() => {
                                          setEditingPointId(point.id);
                                          setEditLabelValue(point.label || '');
                                        }}
                                        className="p-1 text-dark-gray/20 hover:text-gold transition-colors"
                                      >
                                        <Edit3 size={12} />
                                      </button>
                                    </div>
                                    <p className="text-[10px] text-dark-gray/40">
                                      {new Date(point.timestamp).toLocaleString()} • {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                                    </p>
                                  </>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => {
                                    const map = (window as any).leafletMap;
                                    if (map) map.setView([point.lat, point.lng], 13);
                                  }}
                                  className="p-3 text-gold hover:bg-gold/10 rounded-full transition-colors"
                                  title="Voir sur la carte"
                                >
                                  <MapPin size={18} />
                                </button>
                                <button 
                                  onClick={() => handleDeletePoint(point.id)}
                                  className="p-3 text-red-400 hover:text-red-600 transition-colors"
                                  title="Supprimer"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          {!isAdminMode && (
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
              <span>Signal GPS en temps réel</span>
            </div>
          )}
          {isAdminMode && locationError && (
            <p className="text-red-500 text-sm mt-2">{locationError}</p>
          )}
        </motion.div>

        <div className="h-[350px] md:h-[450px] rounded-2xl overflow-hidden shadow-xl border-2 border-gold/20 relative z-10">
          <MapContainer 
            center={center} 
            zoom={5} 
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapInstance points={[...stagePositions, ...trailPositions]} />
            
            {/* Main Stages Markers */}
            {validStages.map((stage) => (
              <Marker 
                key={stage.id} 
                position={[stage.coordinates!.lat, stage.coordinates!.lng]}
              >
                <Popup>
                  <div className="p-2">
                    <h3 className="font-bold text-gold">{stage.title}</h3>
                    <p className="text-xs text-gray-500 mb-2">{stage.date}</p>
                    {stage.imageUrl && (
                      <SafeImage 
                        src={stage.imageUrl} 
                        alt={stage.title} 
                        className="w-full h-24 object-cover rounded mb-2"
                      />
                    )}
                    <p className="text-sm">{stage.description}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Live Trail Polyline */}
            {trailPositions.length > 1 && (
              <Polyline 
                positions={trailPositions} 
                color="#3b82f6" 
                weight={4} 
                opacity={0.6}
              />
            )}

            {/* Tracking Points Markers (Small dots) */}
            {trackingPoints.map((point) => (
              <Marker 
                key={point.id} 
                position={[point.lat, point.lng]}
                icon={L.divIcon({
                  className: 'bg-blue-600 rounded-full border-2 border-white shadow-md',
                  iconSize: [12, 12],
                  iconAnchor: [6, 6]
                })}
              >
                <Popup>
                  <div className="text-xs font-bold text-blue-600">
                    {point.label || 'Point de passage'}
                    <div className="text-[10px] text-gray-500 font-normal">
                      {new Date(point.timestamp).toLocaleString()}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {userLocation && isAdminMode && (
              <>
                <Marker position={userLocation} icon={UserIcon}>
                  <Popup>
                    <div className="p-2 text-center">
                      <p className="font-bold text-blue-600">Vous êtes ici</p>
                      <p className="text-xs text-gray-500">Position enregistrée !</p>
                    </div>
                  </Popup>
                </Marker>
                <RecenterButton position={userLocation} />
              </>
            )}

            {stagePositions.length > 1 && (
              <Polyline 
                positions={stagePositions} 
                color="#D4AF37" 
                weight={3} 
                dashArray="10, 10"
              />
            )}
          </MapContainer>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl text-center">
            <div className="text-gold font-display text-2xl font-bold mb-1">6000 km</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider">Distance Totale</div>
          </div>
          <div className="glass-card p-6 rounded-xl text-center border-gold">
            <div className="text-gold font-display text-2xl font-bold mb-1">En Cours</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider">Statut Actuel</div>
          </div>
          <div className="glass-card p-6 rounded-xl text-center">
            <div className="text-gold font-display text-2xl font-bold mb-1">Février 2027</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider">Prochaine Étape</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMap;
