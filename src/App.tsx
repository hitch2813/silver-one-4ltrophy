import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BackButton from './components/BackButton';
import { Loader2 } from 'lucide-react';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const AdventurePage = lazy(() => import('./pages/AdventurePage'));
const TeamPage = lazy(() => import('./pages/TeamPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const LivePage = lazy(() => import('./pages/LivePage'));
const SupportUsPage = lazy(() => import('./pages/SupportUsPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));

import ProtectedRoute from './components/ProtectedRoute';
import InstagramFloatingButton from './components/InstagramFloatingButton';
import PageAdminBar from './components/PageAdminBar';
import { MOCK_STAGES } from './mockData';
import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Stage } from './types';

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center">
    <Loader2 className="w-12 h-12 text-gold animate-spin mb-4" />
    <p className="text-dark-gray/40 font-display uppercase tracking-widest text-xs animate-pulse">Chargement...</p>
  </div>
);

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

import { AdminProvider } from './AdminContext';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [stages, setStages] = useState<Stage[]>(MOCK_STAGES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'stages'), orderBy('timestamp', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const stageData: Stage[] = [];
      snapshot.forEach((doc) => {
        stageData.push({ id: doc.id, ...doc.data() } as Stage);
      });
      
      if (stageData.length > 0) {
        setStages(stageData);
      }
      setLoading(false);
    }, (error) => {
      setLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'stages');
    });

    return () => unsubscribe();
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AdminProvider>
          <ScrollToTop />
          <div className="min-h-screen font-sans selection:bg-gold selection:text-dark-gray bg-white">
            <motion.div
              className="fixed top-0 left-0 right-0 h-1 bg-gold z-[60] origin-left"
              style={{ scaleX }}
            />
            <Navbar />
            <BackButton />
            <InstagramFloatingButton />
            <PageAdminBar />
            
            <main>
              <AnimatePresence mode="wait">
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/aventure" element={<AdventurePage stages={stages} />} />
                    <Route path="/equipage" element={<TeamPage />} />
                    <Route path="/photos" element={<GalleryPage />} />
                    <Route path="/live" element={<LivePage stages={stages} />} />
                    <Route path="/nous-soutenir" element={<SupportUsPage />} />
                    <Route path="/mentions-legales" element={<LegalPage />} />
                    <Route path="/confidentialite" element={<PrivacyPage />} />
                    <Route 
                      path="/admin" 
                      element={
                        <ProtectedRoute>
                          <AdminDashboard />
                        </ProtectedRoute>
                      } 
                    />
                  </Routes>
                </Suspense>
              </AnimatePresence>
            </main>
            
            <Footer />
          </div>
        </AdminProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
