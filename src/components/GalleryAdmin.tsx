import React, { useState, useRef } from 'react';
import { Upload, Trash2, Loader2, Camera, Plus, X, Edit3 } from 'lucide-react';
import { db, storage, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, deleteDoc, doc, updateDoc, limit } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { useEffect } from 'react';
import { SafeImage } from './SafeImage';
import imageCompression from 'browser-image-compression';
import { motion } from 'motion/react';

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

const GALLERIES = [
  { id: 'preparation', label: 'Préparation' },
  { id: 'raid', label: 'Le Raid' },
  { id: 'solidarite', label: 'Solidarité' },
  { id: 'sponsors', label: 'Sponsors' },
];

export default function GalleryAdmin() {
  const [activeGallery, setActiveGallery] = useState(GALLERIES[0].id);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [isReplacing, setIsReplacing] = useState<string | null>(null);
  const [replacingPhotoId, setReplacingPhotoId] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState<string | null>(null);
  const [tempCaption, setTempCaption] = useState('');
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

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
      where('galleryId', '==', activeGallery),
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
        console.warn('Firestore index missing for GalleryAdmin, falling back to client-side sort');
        const fallbackQ = query(
          collection(db, 'photos'),
          where('galleryId', '==', activeGallery),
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
  }, [activeGallery]);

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
      // Validate activeGallery against allowed values in rules
      const allowedGalleries = ['preparation', 'raid', 'solidarite', 'sponsors'];
      if (!allowedGalleries.includes(activeGallery)) {
        throw new Error(`ID de galerie invalide: ${activeGallery}`);
      }

      const compressionOptions = {
        maxSizeMB: 0.5, // Optimized for web
        maxWidthOrHeight: 1080,
        useWebWorker: true,
        initialQuality: 0.8,
        alwaysKeepResolution: false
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
        const storageRef = ref(storage, `galleries/${activeGallery}/${storageId}_${fileName}`);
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
            setUploadProgress(prev => prev.map(p => p.id === uploadItem.id ? { ...p, status: 'error' as const, error: error.message } : p));
          }, 
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              
              // 5. Create Firestore doc with real URL ONLY when upload succeeds
              await addDoc(collection(db, 'photos'), {
                galleryId: activeGallery,
                url: downloadURL,
                caption: '',
                createdAt: Date.now(),
                updatedAt: Date.now(),
                fileName: fileName
              });
              
              URL.revokeObjectURL(uploadItem.tempUrl);
              
              setUploadProgress(prev => prev.map(p => p.id === uploadItem.id ? { ...p, progress: 100, status: 'done' as const } : p));
            } catch (err: any) {
              console.error('Error finishing upload:', err);
              setUploadProgress(prev => prev.map(p => p.id === uploadItem.id ? { ...p, status: 'error' as const, error: err.message } : p));
            }
          }
        );
      });

    } catch (error) {
      console.error('Error uploading photo:', error);
      handleFirestoreError(error, OperationType.CREATE, 'photos');
      setIsUploading(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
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
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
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

      const storageRef = ref(storage, `galleries/${activeGallery}/replaced_${Date.now()}_${file.name}`);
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
      if (replaceInputRef.current) replaceInputRef.current.value = '';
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

  const handleDeleteClick = (photo: Photo, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPhotoToDelete(photo);
  };

  const confirmDelete = async () => {
    if (!photoToDelete) return;
    try {
      if (photoToDelete.url) {
        try {
          const storageRef = ref(storage, photoToDelete.url);
          await deleteObject(storageRef);
        } catch (storageError) {
          console.error('Error deleting from storage:', storageError);
        }
      }
      await deleteDoc(doc(db, 'photos', photoToDelete.id));
    } catch (error) {
      console.error('Error deleting photo:', error);
      handleFirestoreError(error, OperationType.DELETE, 'photos');
    } finally {
      setPhotoToDelete(null);
    }
  };

  const handleTestIntegration = async () => {
    try {
      const testPhoto = {
        galleryId: activeGallery,
        url: `https://picsum.photos/seed/${Math.random()}/800/800`,
        caption: `Test Admin ${new Date().toLocaleTimeString()}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        fileName: 'test-admin.jpg'
      };
      
      await addDoc(collection(db, 'photos'), testPhoto);
    } catch (error) {
      console.error('Test integration failed:', error);
      handleFirestoreError(error, OperationType.CREATE, 'photos');
    }
  };

  return (
    <div 
      className={`space-y-6 relative rounded-2xl transition-all duration-300 ${isDragging ? 'bg-gold/5 ring-4 ring-gold ring-inset' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-gold/20 backdrop-blur-sm rounded-2xl border-4 border-dashed border-gold">
          <div className="text-center bg-white p-6 rounded-xl shadow-xl">
            <Upload className="mx-auto text-gold mb-2 animate-bounce" size={32} />
            <p className="text-dark-gray font-bold text-sm">Ajouter à {GALLERIES.find(g => g.id === activeGallery)?.label}</p>
          </div>
        </div>
      )}

      {/* Sub-tabs for galleries */}
      <div className="flex space-x-2 p-1 bg-dark-gray/5 rounded-xl">
        {GALLERIES.map(gallery => (
          <button
            key={gallery.id}
            onClick={() => setActiveGallery(gallery.id)}
            className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              activeGallery === gallery.id
                ? 'bg-white text-dark-gray shadow-sm'
                : 'text-dark-gray/40 hover:text-dark-gray/60'
            }`}
          >
            {gallery.label}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center">
        <h4 className="font-bold text-dark-gray uppercase tracking-widest text-sm">
          Photos ({photos.length})
        </h4>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleTestIntegration}
            className="text-[10px] bg-emerald-500/10 text-emerald-600 px-3 py-2 rounded-full font-bold hover:bg-emerald-500/20 transition-colors border border-emerald-500/20"
          >
            Tester l'intégration
          </button>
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
            className="flex items-center space-x-2 px-4 py-2 bg-dark-gray text-white rounded-full font-bold text-xs hover:bg-gold hover:text-dark-gray transition-colors disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="animate-spin" size={14} /> : <Plus size={14} />}
            <span>{isUploading ? 'Envoi...' : 'Ajouter des photos'}</span>
          </button>
        </div>
      </div>

      {uploadProgress.length > 0 && (
        <div className="p-4 bg-paper rounded-2xl border border-gold/20 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-dark-gray">
              {uploadProgress.every(p => p.status === 'done') ? 'Envois terminés' : 'Envoi en cours...'}
            </h4>
            <span className="text-[10px] text-dark-gray/60">{uploadProgress.filter(p => p.status === 'done').length} / {uploadProgress.length}</span>
          </div>
          <div className="space-y-2">
            {uploadProgress.map((p, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-[9px]">
                  <span className="truncate max-w-[150px]">{p.fileName}</span>
                  <span className="font-bold">
                    {p.status === 'waiting' && 'Attente...'}
                    {p.status === 'compressing' && 'Compression...'}
                    {p.status === 'uploading' && `${Math.round(p.progress)}%`}
                    {p.status === 'done' && 'Terminé'}
                    {p.status === 'error' && 'Erreur'}
                    {!isOnline && p.status === 'uploading' && ' (Hors ligne)'}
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
      ) : photos.length === 0 ? (
        <div 
          className="bg-paper p-12 rounded-2xl border border-dashed border-dark-gray/10 text-center cursor-pointer hover:bg-dark-gray/5 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera className="mx-auto text-dark-gray/10 mb-4" size={48} />
          <p className="text-dark-gray/30 font-bold text-sm mb-2">Aucune photo dans cette galerie.</p>
          <p className="text-gold font-bold text-xs uppercase tracking-widest">Cliquez ou glissez-déposez pour ajouter</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative aspect-square rounded-xl overflow-hidden bg-paper border border-dark-gray/5">
              <SafeImage
                src={photo.url}
                alt={photo.caption || "Gallery photo"}
                className="w-full h-full object-cover"
              />
              
              <div className="absolute inset-0 bg-dark-gray/0 md:group-hover:bg-dark-gray/40 transition-colors" />
              
              <div className="absolute top-1 right-1 flex space-x-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-10">
                <button
                  onClick={() => {
                    setEditingCaption(photo.id);
                    setTempCaption(photo.caption || '');
                  }}
                  className="p-1.5 bg-blue-500 text-white rounded-full hover:bg-blue-600 shadow-lg"
                  title="Modifier la légende"
                >
                  <Edit3 size={10} />
                </button>
                <button
                  onClick={() => {
                    setReplacingPhotoId(photo.id);
                    setTimeout(() => replaceInputRef.current?.click(), 0);
                  }}
                  disabled={isReplacing === photo.id}
                  className="p-1.5 bg-gold text-dark-gray rounded-full hover:bg-white shadow-lg"
                  title="Remplacer"
                >
                  {isReplacing === photo.id ? <Loader2 className="animate-spin" size={10} /> : <Upload size={10} />}
                </button>
                <button
                  onClick={(e) => handleDeleteClick(photo, e)}
                  className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 shadow-lg"
                  title="Supprimer"
                >
                  <Trash2 size={10} />
                </button>
              </div>

              {editingCaption === photo.id && (
                <div className="absolute inset-0 z-20 bg-dark-gray/95 p-2 flex flex-col justify-center">
                  <textarea
                    value={tempCaption}
                    onChange={(e) => setTempCaption(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded p-1 text-white text-[10px] mb-1 outline-none"
                    placeholder="Légende..."
                    autoFocus
                  />
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleUpdateCaption(photo.id)}
                      className="flex-1 py-0.5 bg-gold text-dark-gray rounded font-bold text-[9px]"
                    >
                      OK
                    </button>
                    <button
                      onClick={() => setEditingCaption(null)}
                      className="flex-1 py-0.5 bg-white/20 text-white rounded font-bold text-[9px]"
                    >
                      X
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {photoToDelete && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-dark-gray/80 backdrop-blur-sm"
          onClick={() => setPhotoToDelete(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-500 mb-4 mx-auto">
              <Trash2 size={24} />
            </div>
            <h3 className="text-lg font-bold text-center text-dark-gray mb-2">
              Supprimer la photo ?
            </h3>
            <p className="text-dark-gray/60 text-center text-sm mb-6">
              Cette action est irréversible. La photo sera définitivement supprimée de la galerie.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setPhotoToDelete(null)}
                className="flex-1 px-4 py-2 bg-gray-100 text-dark-gray rounded-full font-bold text-sm hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-full font-bold text-sm hover:bg-red-600 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
