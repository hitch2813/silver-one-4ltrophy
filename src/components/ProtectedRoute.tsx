import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdmin } from '../AdminContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAdminMode, isAuthReady } = useAdmin();

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    );
  }

  if (!isAdminMode) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
