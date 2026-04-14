import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Plus, X, Upload, Loader2, Trash2, ChevronLeft, ChevronRight, Edit3 } from 'lucide-react';
import { db, storage, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, deleteDoc, doc, updateDoc, limit } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { useAdmin, Editable } from '../AdminContext';
import { SafeImage } from './SafeImage';
import imageCompression from 'browser-image-compression';

interface Photo {
  id: string;
  galleryId: string;
  url: string;
  caption?: string;
  createdAt: number;
  updatedAt?: number;
  fileName?: string;
}

interface UploadProgress {
  id: string;
  fileName: string;
  progress: number;
  status: 'waiting' | 'compressing' | 'uploading' | 'done' | 'error';
  tempUrl: string;
  error?: string;
  task?: any;
  file?: File;
}

interface GalleryProps {
  galleryId: string;
  title: string;
  description: string;
}

export default function GallerySection({ galleryId, title, description }: GalleryProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [isReplacing, setIsReplacing] = useState<string | null>(null);
  const [replacingPhotoId, setReplacingPhotoId] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState<string | null>(null);
  const [tempCaption, setTempCaption] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { isEditMode } = useAdmin();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, 'photos'),
      where('galleryId', '==', galleryId),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const photoData: Photo[] = [];
      snapshot.forEach((doc) => {
        photoData.push({ id: doc.id, ...doc.data() } as Photo);
      });
      setPhotos(photoData);
      setLoading(false);
      setIsFirstLoad(false);
    }, (error) => {
      // Fallback to query without orderBy if index is missing
      if (error.code === 'failed-precondition' || error.message.includes('index')) {
        console.warn('Firestore index missing for GallerySection, falling back to client-side sort');
        const fallbackQ = query(
          collection(db, 'photos'),
          where('galleryId', '==', galleryId),
          limit(100)
        );
        return onSnapshot(fallbackQ, (snapshot) => {
          const photoData: Photo[] = [];
          snapshot.forEach((doc) => {
            photoData.push({ id: doc.id, ...doc.data() } as Photo);
          });
          photoData.sort((a, b) => b.createdAt - a.createdAt);
          setPhotos(photoData);
          setLoading(false);
          setIsFirstLoad(false);
        });
      }
      setLoading(false);
      setIsFirstLoad(false);
      handleFirestoreError(error, OperationType.LIST, 'photos');
    });

    return () => unsubscribe();
  }, [galleryId]);

  useEffect(() => {
    if (uploadProgress.length > 0) {
      const allDone = uploadProgress.every(p => p.status === 'done' || p.status === 'error');
      if (allDone) {
        setIsUploading(false);
        const timer = setTimeout(() => {
          setUploadProgress(prev => prev.filter(p => p.status !== 'done'));
        }, 3000);
        return () => clearTimeout(timer);
      } else {
        setIsUploading(true);
      }
    } else {
      setIsUploading(false);
    }
  }, [uploadProgress]);

  const processFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const fileArray = Array.from(files);
    
    try {
      // Validate galleryId against allowed values
      const allowedGalleries = ['preparation', 'raid', 'solidarite', 'sponsors'];
      if (!allowedGalleries.includes(galleryId)) {
        throw new Error(`ID de galerie invalide: ${galleryId}`);
      }

      const compressionOptions = {
        maxSizeMB: 0.5, // 500 KB pour un chargement ultra rapide
        maxWidthOrHeight: 1080, // Format HD standard, parfait pour le web
        useWebWorker: true,
        initialQuality: 0.8,
        alwaysKeepResolution: false // Permet de réduire la résolution si nécessaire
      };

      // Initialize progress for all files
      const newUploads: UploadProgress[] = fileArray.map(f => ({
        id: Math.random().toString(36).substring(7),
        fileName: f.name,
        progress: 0,
        status: 'waiting',
        tempUrl: URL.createObjectURL(f),
        file: f
      }));
      
      setUploadProgress(prev => [...prev, ...newUploads]);

      newUploads.forEach(async (uploadItem) => {
        let file = uploadItem.file!;
        const fileName = file.name;
        
        // 1. Update status to compressing
        setUploadProgress(prev => prev.map(p => p.id === uploadItem.id ? { ...p, status: 'compressing' as const } : p));

        // 2. Compress image if it's an image
        if (file.type.startsWith('image/')) {
          try {
            file = await imageCompression(file, compressionOptions);
          } catch (error) {
            console.warn('Compression failed, uploading original file:', error);
          }
        }
        
        // 3. Update status to uploading
        setUploadProgress(prev => prev.map(p => p.id === uploadItem.id ? { ...p, status: 'uploading' as const, progress: 0 } : p));

        // 4. Start upload
        const storageId = `${Date.now()}_${uploadItem.id}`;
        const storageRef = ref(storage, `galleries/${galleryId}/${storageId}_${fileName}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        // Store the task so we can cancel it
        setUploadProgress(prev => prev.map(p => p.id === uploadItem.id ? { ...p, task: uploadTask } : p));

        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(prev => prev.map(p => p.id === uploadItem.id ? { ...p, progress } : p));
          }, 
          (error: any) => {
            if (error.code === 'storage/canceled') {
              return; // L'utilisateur a annulé l'envoi, on ignore cette erreur
            }
            console.error('Upload error:', error);
            setUploadProgress(prev => {
              const updated = prev.map(p => p.id === uploadItem.id ? { ...p, status: 'error' as const, error: error.message } : p);
              return updated;
            });
          }, 
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              
              // 5. Create Firestore doc with real URL ONLY when upload succeeds
              await addDoc(collection(db, 'photos'), {
                galleryId,
                url: downloadURL,
                caption: '',
                createdAt: Date.now(),
                updatedAt: Date.now(),
                fileName: fileName
              });
              
              URL.revokeObjectURL(uploadItem.tempUrl);
              
              setUploadProgress(prev => {
                const updated = prev.map(p => p.id === uploadItem.id ? { ...p, progress: 100, status: 'done' as const } : p);
                return updated;
              });
            } catch (err: any) {
              console.error('Error finishing upload:', err);
              setUploadProgress(prev => {
                const updated = prev.map(p => p.id === uploadItem.id ? { ...p, status: 'error' as const, error: err.message } : p);
                return updated;
              });
            }
          }
        );
      });

    } catch (error) {
      console.error('Error uploading photo:', error);
      handleFirestoreError(error, OperationType.CREATE, 'photos');
      setIsUploading(false);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCancelUpload = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Find item and cancel task outside of state updater
    const item = uploadProgress.find(p => p.id === id);
    if (item) {
      if (item.task) {
        item.task.cancel();
      }
      URL.revokeObjectURL(item.tempUrl);
    }
    
    setUploadProgress(prev => prev.filter(p => p.id !== id));
  };

  const handleRetryLocalUpload = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = uploadProgress.find(p => p.id === id);
    if (!item || !item.file) return;
    
    URL.revokeObjectURL(item.tempUrl);
    setUploadProgress(prev => prev.filter(p => p.id !== id));
    processFiles([item.file]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  };

  const handleReplacePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileInput = e.target.files?.[0];
    if (!fileInput || !replacingPhotoId) return;

    setIsReplacing(replacingPhotoId);
    try {
      let file = fileInput;
      if (file.type.startsWith('image/')) {
        const compressionOptions = {
          maxSizeMB: 0.5,
          maxWidthOrHeight: 1080,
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

      const storageRef = ref(storage, `galleries/${galleryId}/replaced_${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);
      const snapshot = await uploadTask;
      const downloadURL = await getDownloadURL(snapshot.ref);

      // Delete old photo from storage
      const oldPhoto = photos.find(p => p.id === replacingPhotoId);
      if (oldPhoto && oldPhoto.url) {
        try {
          const oldStorageRef = ref(storage, oldPhoto.url);
          await deleteObject(oldStorageRef);
        } catch (storageError) {
          console.error('Error deleting old photo from storage:', storageError);
        }
      }

      await updateDoc(doc(db, 'photos', replacingPhotoId), {
        url: downloadURL,
        updatedAt: Date.now(),
      });
    } catch (error) {
      console.error('Error replacing photo:', error);
      handleFirestoreError(error, OperationType.UPDATE, 'photos');
    } finally {
      setIsReplacing(null);
      setReplacingPhotoId(null);
      if (replaceInputRef.current) {
        replaceInputRef.current.value = '';
      }
    }
  };

  const handleUpdateCaption = async (photoId: string) => {
    try {
      await updateDoc(doc(db, 'photos', photoId), {
        caption: tempCaption,
        updatedAt: Date.now(),
      });
    } catch (error) {
      console.error('Error updating caption:', error);
      handleFirestoreError(error, OperationType.UPDATE, 'photos');
    } finally {
      setEditingCaption(null);
    }
  };

  const handleDeleteClick = (photo: Photo, e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoToDelete(photo);
  };

  const confirmDelete = async () => {
    if (!photoToDelete) return;
    try {
      if (photoToDelete.url) {
        try {
          // Create a reference from the download URL
          const storageRef = ref(storage, photoToDelete.url);
          await deleteObject(storageRef);
        } catch (storageError) {
          console.error('Error deleting from storage:', storageError);
        }
      }
      await deleteDoc(doc(db, 'photos', photoToDelete.id));
      if (selectedPhoto?.id === photoToDelete.id) {
        setSelectedPhoto(null);
      }
    } catch (error) {
      console.error('Error deleting photo:', error);
      handleFirestoreError(error, OperationType.DELETE, 'photos');
    } finally {
      setPhotoToDelete(null);
    }
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex(p => p.id === selectedPhoto.id);
    const nextIndex = (currentIndex + 1) % photos.length;
    setSelectedPhoto(photos[nextIndex]);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex(p => p.id === selectedPhoto.id);
    const prevIndex = (currentIndex - 1 + photos.length) % photos.length;
    setSelectedPhoto(photos[prevIndex]);
  };

  const handleTestIntegration = async () => {
    if (!isEditMode) return;
    
    try {
      const testPhoto = {
        galleryId,
        url: `https://picsum.photos/seed/${Math.random()}/800/800`,
        caption: `Test Integration ${new Date().toLocaleTimeString()}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        fileName: 'test-image.jpg'
      };
      
      await addDoc(collection(db, 'photos'), testPhoto);
    } catch (error) {
      console.error('Test integration failed:', error);
      handleFirestoreError(error, OperationType.CREATE, 'photos');
    }
  };

  return (
    <div 
      className={`mb-20 relative rounded-3xl transition-all duration-300 ${isDragging ? 'bg-gold/5 ring-4 ring-gold ring-inset' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <AnimatePresence>
        {isDragging && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-gold/20 backdrop-blur-sm rounded-3xl border-4 border-dashed border-gold"
          >
            <div className="text-center bg-white p-8 rounded-2xl shadow-2xl">
              <Upload className="mx-auto text-gold mb-4 animate-bounce" size={48} />
              <p className="text-dark-gray font-bold text-xl">Relâchez pour ajouter à {title}</p>
              <p className="text-dark-gray/60 text-sm mt-2">N'importe quelle image, n'importe quelle taille</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 px-4 pt-4">
        <div>
          <Editable contentKey={`gallery_${galleryId}_title`} label={`Titre Galerie ${title}`} type="text">
            <h3 className="font-display text-3xl font-bold text-dark-gray mb-2">{title}</h3>
          </Editable>
          <Editable contentKey={`gallery_${galleryId}_desc`} label={`Description Galerie ${title}`} type="textarea">
            <p className="text-dark-gray/60">{description}</p>
          </Editable>
        </div>
        
        {isEditMode && (
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*"
              multiple
            />
            <input
              type="file"
              ref={replaceInputRef}
              onChange={handleReplacePhoto}
              className="hidden"
              accept="image/*"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center space-x-2 px-6 py-2 bg-gold text-dark-gray rounded-full font-bold text-sm hover:bg-dark-gray hover:text-white transition-colors disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
              <span>{isUploading ? 'Envoi...' : 'Ajouter des photos'}</span>
            </button>
          </div>
        )}
      </div>

      {uploadProgress.length > 0 && (
        <div className="mb-8 p-4 bg-white rounded-2xl border border-gold/20 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-widest text-dark-gray">
              {uploadProgress.every(p => p.status === 'done') ? 'Envois terminés' : 'Envoi en cours...'}
            </h4>
            <span className="text-[10px] text-dark-gray/60">{uploadProgress.filter(p => p.status === 'done').length} / {uploadProgress.length}</span>
          </div>
          <div className="space-y-2">
            {uploadProgress.map((p, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="truncate max-w-[200px]">{p.fileName}</span>
                  <span className="font-bold">
                    {p.status === 'waiting' && 'Attente...'}
                    {p.status === 'compressing' && 'Compression...'}
                    {p.status === 'uploading' && `${Math.round(p.progress)}%`}
                    {p.status === 'done' && 'Terminé'}
                    {p.status === 'error' && 'Erreur'}
                  </span>
                </div>
                <div className="h-1 bg-dark-gray/5 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full transition-colors duration-300 ${p.status === 'done' ? 'bg-green-500' : p.status === 'error' ? 'bg-red-500' : 'bg-gold'}`}
                    initial={{ width: 0 }}
                    animate={{ width: p.status === 'done' ? '100%' : `${p.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isFirstLoad && loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-gold" size={32} />
        </div>
      ) : photos.length === 0 && uploadProgress.length === 0 ? (
        <div className="space-y-6">
          {isEditMode && (
            <div className="flex justify-end">
              <button
                onClick={handleTestIntegration}
                className="text-[10px] bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full font-bold hover:bg-emerald-500/20 transition-colors border border-emerald-500/20"
              >
                Tester l'intégration en temps réel
              </button>
            </div>
          )}
          <div 
            className={`bg-white p-12 rounded-3xl border border-dashed border-dark-gray/10 text-center transition-colors ${isEditMode ? 'cursor-pointer hover:bg-dark-gray/5' : ''}`}
            onClick={() => isEditMode && fileInputRef.current?.click()}
          >
            <Camera className="mx-auto text-dark-gray/20 mb-4" size={48} />
            <p className="text-dark-gray/40 font-bold mb-2">Aucune photo pour le moment.</p>
            {isEditMode && (
              <p className="text-gold font-bold text-xs uppercase tracking-widest">Cliquez ou glissez-déposez pour ajouter</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {isEditMode && (
            <div className="flex justify-end">
              <button
                onClick={handleTestIntegration}
                className="text-[10px] bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full font-bold hover:bg-emerald-500/20 transition-colors border border-emerald-500/20"
              >
                Tester l'intégration en temps réel
              </button>
            </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {uploadProgress.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-paper cursor-wait shadow-sm"
            >
              <SafeImage
                src={item.tempUrl}
                alt={item.fileName}
                className={`w-full h-full object-cover blur-sm grayscale ${item.status === 'error' ? 'opacity-50' : ''}`}
              />
              
              {item.status !== 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-dark-gray/20 backdrop-blur-[2px]">
                  <Loader2 className="animate-spin text-gold mb-2" size={32} />
                  <span className="text-[10px] text-white font-bold uppercase tracking-wider bg-dark-gray/40 px-2 py-1 rounded mb-2">
                    {item.status === 'compressing' ? 'Compression...' : `${Math.round(item.progress)}%`}
                  </span>
                  {!isOnline && (
                    <span className="text-[10px] text-white font-bold uppercase tracking-wider bg-dark-gray/40 px-2 py-1 rounded mb-2">
                      En attente de connexion
                    </span>
                  )}
                  {isEditMode && (
                    <button 
                      onClick={(e) => handleCancelUpload(item.id, e)}
                      className="text-[10px] bg-red-500 text-white px-3 py-1 rounded-full font-bold hover:bg-red-600 transition-colors mt-2"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              )}

              {item.status === 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-500/20 backdrop-blur-[2px] p-4 text-center">
                  <X className="text-red-500 mb-2" size={32} />
                  <span className="text-[10px] text-red-600 font-bold uppercase tracking-wider mb-2">
                    Échec de l'envoi
                  </span>
                  {isEditMode && (
                    <div className="flex space-x-2 mt-2">
                      <button 
                        onClick={(e) => handleRetryLocalUpload(item.id, e)}
                        className="text-[10px] bg-red-500 text-white px-3 py-1 rounded-full font-bold hover:bg-red-600 transition-colors"
                      >
                        Réessayer
                      </button>
                      <button 
                        onClick={(e) => handleCancelUpload(item.id, e)}
                        className="text-[10px] bg-white text-red-500 px-3 py-1 rounded-full font-bold hover:bg-gray-100 transition-colors"
                      >
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
          {photos.map((photo) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              onClick={() => setSelectedPhoto(photo)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-paper cursor-pointer shadow-sm hover:shadow-xl transition-all"
            >
              <SafeImage
                src={photo.url}
                alt={photo.caption || "Gallery photo"}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-dark-gray/0 group-hover:bg-dark-gray/20 transition-colors duration-300" />
              
              {isEditMode && (
                <div className="absolute top-2 right-2 flex space-x-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-10">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingCaption(photo.id);
                      setTempCaption(photo.caption || '');
                    }}
                    className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                    title="Modifier la légende"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setReplacingPhotoId(photo.id);
                      setTimeout(() => replaceInputRef.current?.click(), 0);
                    }}
                    disabled={isReplacing === photo.id}
                    className="p-2 bg-gold text-dark-gray rounded-full hover:bg-white transition-colors"
                    title="Remplacer la photo"
                  >
                    {isReplacing === photo.id ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(photo, e)}
                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    title="Supprimer la photo"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
              
              {editingCaption === photo.id ? (
                <div 
                  className="absolute inset-0 z-20 bg-dark-gray/90 p-4 flex flex-col justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <textarea
                    value={tempCaption}
                    onChange={(e) => setTempCaption(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white text-sm mb-2 outline-none focus:border-gold"
                    placeholder="Légende..."
                    autoFocus
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleUpdateCaption(photo.id)}
                      className="flex-1 py-1 bg-gold text-dark-gray rounded font-bold text-xs"
                    >
                      OK
                    </button>
                    <button
                      onClick={() => setEditingCaption(null)}
                      className="flex-1 py-1 bg-white/20 text-white rounded font-bold text-xs"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : photo.caption && (
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-dark-gray/80 to-transparent text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                  {photo.caption}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-dark-gray/95 backdrop-blur-md p-4 sm:p-8"
          >
            {isEditMode && (
              <button 
                onClick={(e) => handleDeleteClick(selectedPhoto, e)}
                className="absolute top-6 right-20 text-white/50 hover:text-red-500 transition-colors z-[110] bg-dark-gray/50 p-2 rounded-full"
                title="Supprimer la photo"
              >
                <Trash2 size={32} />
              </button>
            )}
            <button 
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-[110] bg-dark-gray/50 p-2 rounded-full"
            >
              <X size={32} />
            </button>

            {photos.length > 1 && (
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
                key={selectedPhoto.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="relative w-full flex justify-center"
              >
                <SafeImage 
                  src={selectedPhoto.url} 
                  alt={selectedPhoto.caption || "Enlarged gallery photo"} 
                  className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                />
                {selectedPhoto.caption && (
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-dark-gray to-transparent text-white text-center">
                    <p className="text-lg font-medium">{selectedPhoto.caption}</p>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {photoToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-dark-gray/80 backdrop-blur-sm"
            onClick={() => setPhotoToDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gold/20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-dark-gray/5 flex justify-between items-center bg-paper">
                <div className="flex items-center space-x-2">
                  <Trash2 className="text-red-500" size={20} />
                  <h3 className="font-display font-bold text-dark-gray uppercase tracking-wider">
                    Confirmer la suppression
                  </h3>
                </div>
                <button onClick={() => setPhotoToDelete(null)} className="text-dark-gray/40 hover:text-dark-gray transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8">
                <p className="text-dark-gray mb-6">
                  Êtes-vous sûr de vouloir supprimer cette photo ? Cette action est irréversible.
                </p>
                
                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => setPhotoToDelete(null)}
                    className="px-6 py-2 rounded-full border border-dark-gray/20 text-dark-gray hover:bg-dark-gray/5 transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="px-6 py-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors font-medium flex items-center space-x-2"
                  >
                    <Trash2 size={18} />
                    <span>Supprimer</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
