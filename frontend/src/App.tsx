import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './store/authStore';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/layout/ProtectedRoute';

const AuthPage = lazy(() => import('./pages/AuthPage'));
const PathSelectionPage = lazy(() => import('./pages/PathSelectionPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const RealmMapPage = lazy(() => import('./pages/RealmMapPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000 } },
});

const PageFallback = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-6 h-6 rounded-full border border-t-transparent animate-spin"
      style={{ borderColor: '#7ec8e3', borderTopColor: 'transparent' }} />
  </div>
);

const AppRoutes = () => {
  const { isAuthenticated, user, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#050508' }}>
      <div className="text-center space-y-3">
        <div className="w-8 h-8 rounded-full border border-t-transparent animate-spin mx-auto"
          style={{ borderColor: '#7ec8e3', borderTopColor: 'transparent' }} />
        <p className="text-xs tracking-[0.3em] uppercase" style={{ color: '#8888a8' }}>Awakening...</p>
      </div>
    </div>
  );
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/auth" element={
          isAuthenticated ? <Navigate to={user?.path ? '/' : '/select-path'} replace /> : <AuthPage />
        } />
        <Route path="/select-path" element={
          <ProtectedRoute>
            {user?.path ? <Navigate to="/" replace /> : <PathSelectionPage />}
          </ProtectedRoute>
        } />
        <Route element={<ProtectedRoute requirePath><Layout /></ProtectedRoute>}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/realms" element={<RealmMapPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
export default App;
