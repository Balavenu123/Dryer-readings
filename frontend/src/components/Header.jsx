import React, { useState, useRef, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Header({ title, onMenuClick }) {
  const { opcStatus } = useSocket();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="fixed top-0 right-0 w-full md:w-[calc(100%-260px)] h-16 bg-background border-b border-outline-variant z-30 flex items-center justify-between px-3 sm:px-6 gap-2">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden p-2 -ml-1 rounded-lg hover:bg-surface-container-low text-on-background cursor-pointer"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <h2 className="font-headline-md text-base sm:text-headline-md text-on-background truncate">{title || 'Dryer Monitoring'}</h2>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 shrink-0">
        {/* PLC Status */}
        <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 bg-surface-container-low rounded border border-outline-variant">
          <span className={`w-2 h-2 rounded-full ${opcStatus.status === 'Connected' ? 'bg-secondary animate-pulse' : opcStatus.usingSimulator ? 'bg-tertiary animate-pulse' : 'bg-error'}`}></span>
          <span className={`text-[10px] sm:text-label-sm uppercase font-bold tracking-tight ${opcStatus.status === 'Connected' ? 'text-secondary' : opcStatus.usingSimulator ? 'text-tertiary' : 'text-error'}`}>
            {opcStatus.status === 'Connected' ? 'PLC Online' : opcStatus.usingSimulator ? 'Simulation' : 'PLC Offline'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* User menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-surface-container-low rounded-full transition-all text-on-background cursor-pointer border border-transparent hover:border-outline-variant"
            >
              <span className="material-symbols-outlined text-[20px]">account_circle</span>
              <span className="font-label-sm text-sm capitalize hidden sm:block">{user?.username}</span>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">expand_more</span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-12 w-52 bg-surface-container border border-outline-variant rounded-lg shadow-2xl overflow-hidden z-50">
                {/* User info */}
                <div className="px-4 py-3 border-b border-outline-variant bg-surface-container-high">
                  <p className="font-bold text-on-background text-sm capitalize">{user?.username}</p>
                  <p className="text-[10px] font-label-mono text-on-surface-variant uppercase tracking-wider">
                    {user?.role === 'superadmin' ? 'Super Admin' : user?.role === 'admin' ? 'Admin' : 'Monitor'}
                  </p>
                </div>

                {/* Admin panel shortcut (superadmin or admin) */}
                {(user?.role === 'superadmin' || user?.role === 'admin') && (
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/admin'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer text-left"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary">admin_panel_settings</span>
                    User Management
                  </button>
                )}

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-error hover:bg-error-container/20 transition-colors cursor-pointer text-left border-t border-outline-variant"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
