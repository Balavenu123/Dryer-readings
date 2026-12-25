import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Header from './components/Header';

import Login from './pages/Login';
import DryerDetails from './pages/DryerDetails';
import Settings from './pages/Settings';
import Admin from './pages/Admin';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-blue-200">
          <span className="material-symbols-outlined animate-spin text-[28px]">progress_activity</span>
          <span className="uppercase tracking-widest text-sm font-bold">Loading SCADA...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function RequireSuperAdmin({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'superadmin') {
    return <Navigate to="/dryer/1" replace />;
  }
  return children;
}

function RequireAdmin({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'superadmin' && user?.role !== 'admin') {
    return <Navigate to="/dryer/1" replace />;
  }
  return children;
}

function MainLayout() {
  const { token } = useAuth();

  return (
    <SocketProvider token={token}>
      <div className="min-h-screen flex flex-col text-white">
        <Header />
        <main className="flex-1 overflow-y-auto flex flex-col">
          <Routes>
            <Route path="/" element={<Navigate to="/dryer/1" replace />} />
            <Route path="/dryer/:id" element={<DryerDetails />} />
            <Route
              path="/settings"
              element={
                <RequireSuperAdmin>
                  <Settings />
                </RequireSuperAdmin>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <Admin />
                </RequireAdmin>
              }
            />
            <Route path="*" element={<Navigate to="/dryer/1" replace />} />
          </Routes>
        </main>
      </div>
    </SocketProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginRedirect />} />
          <Route
            path="/*"
            element={
              <RequireAuth>
                <MainLayout />
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function LoginRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dryer/1" replace />;
  return <Login />;
}
