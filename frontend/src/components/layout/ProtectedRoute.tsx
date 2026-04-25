import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';

interface Props {
  children: React.ReactNode;
  requirePath?: boolean;
}

const ProtectedRoute = ({ children, requirePath = false }: Props) => {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#050508' }}>
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border border-t-transparent animate-spin mx-auto"
            style={{ borderColor: '#7ec8e3', borderTopColor: 'transparent' }} />
          <p className="text-xs tracking-[0.3em] uppercase" style={{ color: '#8888a8' }}>Awakening...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  if (requirePath && user && !user.path) return <Navigate to="/select-path" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
