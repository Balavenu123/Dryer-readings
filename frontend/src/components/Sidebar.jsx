import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import advantaSymbol from '../assets/advanta_symbol.png';

export default function Sidebar({ isOpen = false, onClose }) {
  const { user } = useAuth();

  const getLinkClass = ({ isActive }) => {
    const base = "flex items-center gap-3 px-4 py-3 transition-colors active:opacity-80 transition-all font-body-md text-body-md";
    if (isActive) {
      return `${base} text-primary border-l-4 border-primary bg-surface-container-high font-bold`;
    }
    return `${base} text-on-surface-variant hover:bg-surface-container-highest`;
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      <aside className={`fixed left-0 top-0 h-full w-[260px] bg-surface-container border-r border-outline-variant flex flex-col z-50 transition-transform duration-200 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      <div className="py-6 px-4 border-b border-outline-variant/30 flex flex-col items-center justify-center gap-2 bg-surface-container-low/50">
        <img src={advantaSymbol} alt="Advanta Symbol" className="h-16 w-16 object-contain" />
        <div className="text-center">
          <h2 className="text-2xl font-black uppercase tracking-[0.18em] font-sans" style={{ color: '#173164' }}>Advanta</h2>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 mt-10 space-y-1 px-2">
        <NavLink to="/dryer/1" className={getLinkClass} onClick={onClose}>
          <span className="material-symbols-outlined">air</span>
          <span>Aishwarya Dryer 3</span>
        </NavLink>
        <NavLink to="/dryer/2" className={getLinkClass} onClick={onClose}>
          <span className="material-symbols-outlined">air</span>
          <span>Eluru PSPL Dryer11</span>
        </NavLink>
        <NavLink to="/dryer/3" className={getLinkClass} onClick={onClose}>
          <span className="material-symbols-outlined">air</span>
          <span>Eluru PSPL Dryer12</span>
        </NavLink>
        {user?.role === 'superadmin' && (
          <NavLink to="/settings" className={getLinkClass} onClick={onClose}>
            <span className="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </NavLink>
        )}

        {/* Admin & Super Admin section */}
        {(user?.role === 'superadmin' || user?.role === 'admin') && (
          <>
            <div className="px-4 pt-6 pb-1">
              <span className="text-[10px] font-label-mono uppercase tracking-widest text-on-surface-variant/50">
                Administration
              </span>
            </div>
            <NavLink to="/admin" className={getLinkClass} onClick={onClose}>
              <span className="material-symbols-outlined">admin_panel_settings</span>
              <span>User Management</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Operator profile */}
      <div className="p-4 border-t border-outline-variant flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center border border-outline-variant">
          <span className="material-symbols-outlined text-[22px] text-on-surface-variant">account_circle</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-label-sm text-label-sm font-bold truncate text-on-surface capitalize">
            {user?.username || 'Unknown'}
          </p>
          <p className="font-label-sm text-label-sm text-on-surface-variant truncate capitalize">
            {user?.role === 'superadmin' ? 'Super Admin' : user?.role === 'admin' ? 'Admin' : 'Monitor'}
          </p>
        </div>
      </div>
    </aside>
    </>
  );
}
