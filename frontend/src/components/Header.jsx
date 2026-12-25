import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import advantaSymbol from '../assets/advanta_symbol.png';

export default function Header() {
  const { opcStatus, telemetry, currentTime } = useSocket();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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

  // Determine active dryer for header status badge
  const match = location.pathname.match(/^\/dryer\/(\d+)/);
  const activeDryerId = match ? parseInt(match[1], 10) : 1;
  const activeDryer = telemetry.find(d => d.dryerId === activeDryerId) || telemetry[0];
  const isRunning = activeDryer?.status === 'Running';

  const formattedDateTime = (() => {
    const d = currentTime ? new Date(currentTime) : new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const time = d.toLocaleTimeString('en-GB', { hour12: false });
    return `${day}/${month}/${year} ${time}`;
  })();

  const getTabClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded text-xs sm:text-sm font-semibold tracking-wide transition-all whitespace-nowrap cursor-pointer ${
      isActive ? 'scada-tab-active' : 'scada-tab'
    }`;

  return (
    <header className="w-full z-40 sticky top-0 shadow-lg">
      {/* Top Industrial Navy Bar */}
      <div className="scada-header-bar flex items-center justify-between px-2 sm:px-4 py-1.5 gap-3">
        {/* Left: White Advanta Logo Box + System Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-white rounded px-2 sm:px-2.5 py-1 flex items-center gap-2 shrink-0 shadow">
            <img src={advantaSymbol} alt="Advanta" className="h-6 w-6 sm:h-7 sm:w-7 object-contain" />
            <span className="hidden sm:inline text-sm sm:text-base font-black uppercase tracking-[0.16em]" style={{ color: '#173164' }}>
              Advanta
            </span>
          </div>
          <div className="hidden sm:block h-7 w-[2px] bg-blue-400/50 shrink-0" />
          <h1 className="text-sm sm:text-lg lg:text-xl font-extrabold uppercase tracking-wider text-white truncate">
            CORN SEED DRYER – SCADA MONITORING &amp; CONTROL
          </h1>
        </div>

        {/* Right: Timestamp, Running Badge, PLC Pill, User Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden lg:inline-block font-mono text-xs sm:text-sm font-bold text-slate-100 tracking-wider">
            {formattedDateTime}
          </span>

          {/* Dryer Running/Stopped Badge */}
          {activeDryer && (
            <span
              className={`hidden sm:inline-block px-2.5 py-1 rounded text-xs font-extrabold uppercase tracking-wider border ${
                isRunning
                  ? 'bg-[#00C853] border-[#69F0AE] text-white shadow-[0_0_8px_rgba(0,200,83,0.45)]'
                  : 'bg-[#DC2626] border-[#FCA5A5] text-white'
              }`}
            >
              {isRunning ? 'RUNNING' : 'STOPPED'}
            </span>
          )}

          {/* PLC Status Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#071a38] border border-blue-400/60">
            <span
              className={`w-2 h-2 rounded-full ${
                opcStatus.status === 'Connected'
                  ? 'bg-[#00E676] animate-pulse'
                  : opcStatus.usingSimulator
                  ? 'bg-[#F59E0B] animate-pulse'
                  : 'bg-[#EF4444]'
              }`}
            />
            <span
              className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                opcStatus.status === 'Connected'
                  ? 'text-[#00E676]'
                  : opcStatus.usingSimulator
                  ? 'text-[#FACC15]'
                  : 'text-[#EF4444]'
              }`}
            >
              {opcStatus.status === 'Connected'
                ? 'PLC Online'
                : opcStatus.usingSimulator
                ? 'Simulation'
                : 'PLC Offline'}
            </span>
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0d336e] hover:bg-[#154694] border border-blue-400/50 text-white cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">account_circle</span>
              <span className="text-xs font-semibold capitalize hidden md:inline">{user?.username}</span>
              <span className="material-symbols-outlined text-[16px] text-blue-200">expand_more</span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-10 w-52 bg-[#0b2a5b] border border-blue-400 rounded-md shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-2.5 border-b border-blue-500/40 bg-[#133d7c]">
                  <p className="font-bold text-white text-sm capitalize">{user?.username}</p>
                  <p className="text-[10px] font-mono text-blue-200 uppercase tracking-wider">
                    {user?.role === 'superadmin' ? 'Super Admin' : user?.role === 'admin' ? 'Admin' : 'Monitor'}
                  </p>
                </div>
                {(user?.role === 'superadmin' || user?.role === 'admin') && (
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/admin'); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#194d9c] transition-colors cursor-pointer text-left"
                  >
                    <span className="material-symbols-outlined text-[17px] text-[#38BDF8]">admin_panel_settings</span>
                    User Management
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-900/40 transition-colors cursor-pointer text-left border-t border-blue-500/40"
                >
                  <span className="material-symbols-outlined text-[17px]">logout</span>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Navigation Glossy Blue Tab Strip */}
      <nav className="scada-nav-strip px-2 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 sm:pb-0">
          <NavLink to="/dryer/1" className={getTabClass}>
            <span className="material-symbols-outlined text-[16px]">home</span>
            <span>Aishwarya Dryer 3</span>
          </NavLink>
          <NavLink to="/dryer/2" className={getTabClass}>
            <span className="material-symbols-outlined text-[16px]">air</span>
            <span>Eluru PSPL Dryer11</span>
          </NavLink>
          <NavLink to="/dryer/3" className={getTabClass}>
            <span className="material-symbols-outlined text-[16px]">air</span>
            <span>Eluru PSPL Dryer12</span>
          </NavLink>
          {user?.role === 'superadmin' && (
            <NavLink to="/settings" className={getTabClass}>
              <span className="material-symbols-outlined text-[16px]">settings</span>
              <span>Settings</span>
            </NavLink>
          )}
          {(user?.role === 'superadmin' || user?.role === 'admin') && (
            <NavLink to="/admin" className={getTabClass}>
              <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
              <span>User Management</span>
            </NavLink>
          )}
        </div>

        {/* Right Quick Info Pills */}
        <div className="hidden xl:flex items-center gap-2 text-xs font-bold">
          <div className="flex items-center gap-1.5 bg-[#092554] border border-blue-400/60 rounded px-2.5 py-1">
            <span className="text-blue-200">Mode:</span>
            <span className="px-1.5 py-0.5 rounded bg-[#00C853] text-white text-[10px] uppercase">
              {opcStatus.usingSimulator ? 'SIMULATION' : 'AUTOMATIC'}
            </span>
          </div>
        </div>
      </nav>
    </header>
  );
}
