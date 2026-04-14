import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, onSnapshot, doc, setDoc } from 'firebase/firestore';

interface SiteContent {
  [key: string]: string;
}

interface SiteContentContextType {
  content: SiteContent;
  loading: boolean;
  updateContent: (key: string, value: string) => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextType>({
  content: {},
  loading: true,
  updateContent: async () => {},
});

export const useSiteContent = () => useContext(SiteContentContext);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'siteContent'), (snapshot) => {
      const newContent: SiteContent = {};
      snapshot.forEach((doc) => {
        const data = doc.data();
        newContent[data.key] = data.value;
      });
      setContent(newContent);
      setLoading(false);

      // Apply theme colors to CSS variables
      const root = document.documentElement;
      if (newContent['theme_color_gold']) root.style.setProperty('--color-gold', newContent['theme_color_gold']);
      if (newContent['theme_color_dark_gray']) root.style.setProperty('--color-dark-gray', newContent['theme_color_dark_gray']);
      if (newContent['theme_color_paper']) root.style.setProperty('--color-paper', newContent['theme_color_paper']);
    }, (error) => {
      console.error("Error fetching site content:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateContent = async (key: string, value: string) => {
    try {
      await setDoc(doc(collection(db, 'siteContent'), key), {
        key,
        value,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating content:', error);
      throw error;
    }
  };

  return (
    <SiteContentContext.Provider value={{ content, loading, updateContent }}>
      {children}
    </SiteContentContext.Provider>
  );
};
