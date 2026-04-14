import React, { createContext, useContext, useState, ReactNode, useRef, useEffect } from 'react';
import { useSiteContent } from './SiteContentContext';
import { db, storage, auth, handleFirestoreError, OperationType } from './firebase';
import { collection, doc, setDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { Edit2, Check, X, Image as ImageIcon, Type, Upload, Loader2 } from 'lucide-react';
import { SafeImage } from './components/SafeImage';
import imageCompression from 'browser-image-compression';

interface AdminContextType {
  isAdminMode: boolean;
  isEditMode: boolean;
  isAuthReady: boolean;
  setIsEditMode: (mode: boolean) => void;
  openEditor: (key: string, label: string, type: 'text' | 'image' | 'textarea') => void;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [editingItem, setEditingItem] = useState<{ key: string; label: string; type: 'text' | 'image' | 'textarea' } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { content } = useSiteContent();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists() && userDoc.data().role === 'admin') {
            setIsAdminMode(true);
          } else if (user.email === import.meta.env.VITE_ADMIN_EMAIL) {
            setIsAdminMode(true);
            await setDoc(doc(db, 'users', user.uid), {
              email: user.email,
              role: 'admin'
            }, { merge: true });
          } else {
            setIsAdminMode(false);
            setIsEditMode(false);
          }
        } catch (error) {
          console.error("Error checking admin role:", error);
          if (user.email === import.meta.env.VITE_ADMIN_EMAIL) {
            setIsAdminMode(true);
          } else {
            setIsAdminMode(false);
            setIsEditMode(false);
          }
        }
      } else {
        setIsAdminMode(false);
        setIsEditMode(false);
      }
      setIsAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error logging in:", error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setIsAdminMode(false);
      setIsEditMode(false);
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const openEditor = (key: string, label: string, type: 'text' | 'image' | 'textarea') => {
    setEditingItem({ key, label, type });
    setEditValue(content[key] || '');
  };

  const [isSaving, setIsSaving] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileInput = e.target.files?.[0];
    if (!fileInput || !editingItem) return;

    setIsUploading(true);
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
      
      const storageRef = ref(storage, `site-content/${editingItem.key}_${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      // Delete old image if it's in Firebase Storage
      if (editValue && editValue.includes('firebasestorage.googleapis.com')) {
        try {
          const oldStorageRef = ref(storage, editValue);
          await deleteObject(oldStorageRef);
        } catch (error) {
          console.error('Error deleting old image:', error);
        }
      }
      
      setEditValue(downloadURL);
    } catch (error) {
      console.error('Error uploading file:', error);
      handleFirestoreError(error, OperationType.CREATE, 'site-content');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    if (!editingItem) return;
    setIsSaving(true);
    try {
      await setDoc(doc(collection(db, 'siteContent'), editingItem.key), {
        key: editingItem.key,
        value: editValue,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving content:', error);
      handleFirestoreError(error, OperationType.UPDATE, 'siteContent');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminContext.Provider value={{ isAdminMode, isEditMode, isAuthReady, setIsEditMode, openEditor, login, logout }}>
      {children}
      
      {/* Inline Editor Modal */}
      {editingItem && (
        <div 
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-dark-gray/80 backdrop-blur-sm"
          onClick={() => setEditingItem(null)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gold/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-dark-gray/5 flex justify-between items-center bg-paper">
              <div className="flex items-center space-x-2">
                {editingItem.type === 'image' ? <ImageIcon className="text-gold" size={20} /> : <Type className="text-gold" size={20} />}
                <h3 className="font-display font-bold text-dark-gray uppercase tracking-wider">
                  Modifier : <span className="text-gold italic">{editingItem.label}</span>
                </h3>
              </div>
              <button onClick={() => setEditingItem(null)} className="text-dark-gray/40 hover:text-dark-gray transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8">
              {editingItem.type === 'textarea' ? (
                <textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full h-40 p-4 rounded-xl border-2 border-dark-gray/5 focus:border-gold outline-none transition-all font-sans resize-none"
                  placeholder="Entrez le texte ici..."
                />
              ) : (
                <div className="space-y-4">
                  {editingItem.type === 'image' && (
                    <div className="flex flex-col space-y-2">
                      <label className="text-xs font-bold text-dark-gray/40 uppercase tracking-widest">URL de l'image ou Téléchargement</label>
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="flex-1 p-4 rounded-xl border-2 border-dark-gray/5 focus:border-gold outline-none transition-all font-sans"
                          placeholder="URL de l'image..."
                        />
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="px-4 bg-paper border-2 border-dark-gray/5 rounded-xl hover:border-gold transition-all flex items-center justify-center text-dark-gray disabled:opacity-50"
                          title="Télécharger depuis l'ordinateur"
                        >
                          {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          className="hidden"
                          accept="image/*"
                        />
                      </div>
                    </div>
                  )}
                  {editingItem.type === 'text' && (
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-full p-4 rounded-xl border-2 border-dark-gray/5 focus:border-gold outline-none transition-all font-sans"
                      placeholder="Entrez le texte..."
                    />
                  )}
                </div>
              )}
              
              {editingItem.type === 'image' && editValue && (
                <div className="mt-6">
                  <p className="text-xs font-bold text-dark-gray/40 uppercase tracking-widest mb-2">Aperçu</p>
                  <div className="aspect-video rounded-xl overflow-hidden border border-dark-gray/10">
                    <SafeImage src={editValue} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-6 bg-paper border-t border-dark-gray/5 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setEditingItem(null)}
                className="order-2 sm:order-1 flex-1 px-6 py-3 rounded-full border-2 border-dark-gray/10 font-bold text-dark-gray hover:bg-dark-gray/5 transition-all"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={isUploading || isSaving}
                className="order-1 sm:order-2 flex-1 px-6 py-3 rounded-full bg-gold text-dark-gray font-bold hover:bg-dark-gray hover:text-white transition-all shadow-lg shadow-gold/20 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-dark-gray border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Check size={20} />
                )}
                <span>{isSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}

interface EditableProps {
  contentKey: string;
  label: string;
  type?: 'text' | 'image' | 'textarea';
  children: ReactNode;
  className?: string;
}

export function Editable({ contentKey, label, type = 'text', children, className = '' }: EditableProps) {
  const { isEditMode, openEditor } = useAdmin();

  if (!isEditMode) return <div className={className}>{children}</div>;

  return (
    <div 
      className={`relative group cursor-pointer ring-2 ring-transparent hover:ring-gold/50 transition-all rounded-lg ${className}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openEditor(contentKey, label, type);
      }}
    >
      {children}
      <div className="absolute top-2 right-2 z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
        <div className="bg-gold text-dark-gray p-2 rounded-full shadow-lg border border-white/20">
          <Edit2 size={14} />
        </div>
      </div>
      <div className="absolute inset-0 bg-gold/5 pointer-events-none rounded-lg border border-gold/20 md:border-transparent md:group-hover:border-gold/20"></div>
    </div>
  );
}
