import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

import Login from './pages/Login';
import DryerDetails from './pages/DryerDetails';
import Trends from './pages/Trends';
import Settings from './pages/Settings';
import Admin from './pages/Admin';

// ── Redirect to login if not authenticated ──────────────────────────────────
function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-on-surface-variant">
          <span className="material-symbols-outlined animate-spin text-[28px]">progress_activity</span>
          <span className="font-label-sm uppercase tracking-widest text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

// ── Super admin only route ──────────────────────────────────────────────────
function RequireSuperAdmin({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'superadmin') {
    return <Navigate to="/dryer/1" replace />;
  }
  return children;
}

// ── Admin or super admin route ──────────────────────────────────────────────
function RequireAdmin({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'superadmin' && user?.role !== 'admin') {
    return <Navigate to="/dryer/1" replace />;
  }
  return children;
}

// ── Main app layout (requires auth) ────────────────────────────────────────
function MainLayout() {
  const { token } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dryer/1') return 'Aishwarya Dryer 3 Details';
    if (path === '/dryer/2') return 'Eluru PSPL Dryer11 Details';
    if (path === '/dryer/3') return 'Eluru PSPL Dryer12 Details';
    if (path.startsWith('/dryer/')) return 'Dryer Details';
    if (path === '/trends') return 'Historical Trends';
    if (path === '/settings') return 'System Configuration';
    if (path === '/admin') return 'User Management';
    return 'Dryer Monitoring';
  };

  return (
    <SocketProvider token={token}>
      <div className="flex min-h-screen overflow-hidden bg-background text-on-background">
        <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
        <div className="flex-1 md:ml-[260px] flex flex-col h-screen relative w-full">
          <Header title={getPageTitle()} onMenuClick={() => setMobileMenuOpen(true)} />
          <main className="flex-1 mt-16 overflow-y-auto bg-background flex flex-col">
            <Routes>
              <Route path="/" element={<Navigate to="/dryer/1" replace />} />
              <Route path="/dryer/:id" element={<DryerDetails />} />
              <Route path="/trends" element={<Trends />} />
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
      </div>
    </SocketProvider>
  );
}

// ── Root ────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginRedirect />} />

          {/* Protected — everything else */}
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

// If already logged in and visiting /login, go to app
function LoginRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dryer/1" replace />;
  return <Login />;
}
