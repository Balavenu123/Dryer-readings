import React from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import dryerPhoto from '../assets/dryer_photo.jpg';

function fmt(val, decimals = 1) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '--';
  return Number(val).toFixed(decimals);
}

function ThermometerSymbol({ className = 'w-5 h-7 shrink-0' }) {
  return (
    <svg viewBox="0 0 28 42" className={className} aria-hidden="true">
      {/* Outer white body */}
      <path
        d="M11 5a3 3 0 0 1 6 0v20.4a6.5 6.5 0 1 1-6 0V5z"
        fill="#0b2550"
        stroke="#ffffff"
        strokeWidth="2.2"
      />
      {/* Red mercury stem & bulb */}
      <rect x="12.6" y="13" width="2.8" height="14.5" rx="1.4" fill="#ef4444" />
      <circle cx="14" cy="31" r="4.3" fill="#ef4444" />
      <circle cx="12.7" cy="29.7" r="1.2" fill="#fca5a5" />
      {/* Side scale ticks */}
      <line x1="19" y1="8" x2="23" y2="8" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="19" y1="12.5" x2="22" y2="12.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="19" y1="17" x2="23" y2="17" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="19" y1="21.5" x2="22" y2="21.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function DropletSymbol({ className = 'w-5 h-6 shrink-0' }) {
  return (
    <svg viewBox="0 0 28 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="scadaDropGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <path
        d="M14 2C14 2 4 14.2 4 22a10 10 0 0 0 20 0C24 14.2 14 2 14 2z"
        fill="url(#scadaDropGrad)"
        stroke="#bae6fd"
        strokeWidth="1.4"
      />
      <ellipse cx="10.2" cy="22.5" rx="2.1" ry="4.2" transform="rotate(-18 10.2 22.5)" fill="#ffffff" opacity="0.75" />
    </svg>
  );
}

function FanWheelSymbol({ className = 'w-7 h-7 shrink-0' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="15.5" fill="#071b3c" stroke="#e2e8f0" strokeWidth="2.2" />
      <circle cx="18" cy="18" r="12.5" fill="none" stroke="#94a3b8" strokeWidth="1" />
      {[0, 60, 120, 180, 240, 300].map(deg => (
        <path
          key={deg}
          d="M18 18 L14.5 7.5 A11 11 0 0 1 21.5 7.5 Z"
          fill="#e2e8f0"
          transform={`rotate(${deg} 18 18)`}
        />
      ))}
      <circle cx="18" cy="18" r="4.2" fill="#0b2a5b" stroke="#ffffff" strokeWidth="1.6" />
      <circle cx="18" cy="18" r="1.5" fill="#38bdf8" />
    </svg>
  );
}

export default function DryerDetails() {
  const { id } = useParams();
  const { telemetry } = useSocket();

  const dryerId = parseInt(id, 10) || 1;
  const dryer = telemetry.find(d => d.dryerId === dryerId) || telemetry[0];

  if (!dryer) {
    return (
      <div className="p-8 text-center">
        <h3 className="text-lg font-bold text-red-400">Dryer not found</h3>
      </div>
    );
  }

  const tempRh = dryer.tempRh || {};

  const upperAvg = tempRh.topTunnelAvgTemp ?? dryer.topTemp;
  const lowerAvg = tempRh.bottomTunnelAvgTemp ?? dryer.bottomTemp;
  const upperRh = tempRh.topTunnelMidHumidity;
  const lowerRh = tempRh.bottomTunnelMidHumidity;
  const upperPress = tempRh.topTunnelPressure ?? dryer.topPressure;
  const lowerPress = tempRh.bottomTunnelPressure ?? dryer.bottomPressure;

  const upperZones = [
    { label: 'START', temp: tempRh.topTunnelStartTemp, rh: tempRh.topTunnelStartHumidity },
    { label: 'MID', temp: tempRh.topTunnelMidTemp, rh: tempRh.topTunnelMidHumidity },
    { label: 'END', temp: tempRh.topTunnelEndTemp, rh: tempRh.topTunnelEndHumidity }
  ];

  const lowerZones = [
    { label: 'START', temp: tempRh.bottomTunnelStartTemp, rh: tempRh.bottomTunnelStartHumidity },
    { label: 'MID', temp: tempRh.bottomTunnelMidTemp, rh: tempRh.bottomTunnelMidHumidity },
    { label: 'END', temp: tempRh.bottomTunnelEndTemp, rh: tempRh.bottomTunnelEndHumidity }
  ];

  return (
    <div className="p-2.5 sm:p-3 flex flex-col gap-2.5 w-full mx-auto">
      {/* HERO PHOTO SECTION WITH SCADA OVERLAYS */}
      <section className="relative w-full rounded-lg overflow-hidden border-2 border-blue-400/70 shadow-2xl bg-[#071b3c]">
        <img
          src={dryerPhoto}
          alt={dryer.name}
          className="w-full h-[240px] sm:h-[300px] lg:h-[340px] xl:h-[370px] object-cover object-[center_45%] brightness-115 contrast-110 saturate-125"
        />

        {/* Light sky-friendly subtle bottom edge only for banner contrast */}
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#071b3c]/45 to-transparent pointer-events-none" />

        {/* Top-Left Overlay: DRYER SUMMARY */}
        <div className="scada-overlay-card rounded-md p-2 sm:p-3 w-[185px] sm:w-[235px] absolute top-2.5 left-2.5 sm:top-4 sm:left-4">
          <div className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-white border-b border-blue-400/50 pb-1 mb-1.5">
            DRYER SUMMARY
          </div>
          <div className="space-y-1 text-[11px] sm:text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-blue-200">Unit:</span>
              <span className="font-bold text-[#FACC15] truncate">{dryer.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-blue-200">Upper Avg:</span>
              <span className="font-mono font-bold text-[#FACC15]">{fmt(upperAvg)} °C</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-blue-200">Lower Avg:</span>
              <span className="font-mono font-bold text-[#FACC15]">{fmt(lowerAvg)} °C</span>
            </div>
          </div>
        </div>

        {/* Bottom-Center Banner Pill */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 scada-overlay-card rounded-md px-4 sm:px-6 py-1 flex items-center gap-2 whitespace-nowrap">
          <span className="text-xs sm:text-base font-extrabold text-white uppercase tracking-wider">
            {dryer.name}
          </span>
        </div>
      </section>

      {/* SIDE-BY-SIDE UPPER & LOWER TUNNEL CARDS (FULL WIDTH — BIG SYMBOLS & NUMBERS, NO OVERFLOW) */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        {/* UPPER TUNNEL (TOP) */}
        <div className="scada-card rounded-lg p-3.5 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 border-b border-blue-400/40 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#FACC15] shrink-0" />
              <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                UPPER TUNNEL (TOP — PASS 1)
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold whitespace-nowrap">
              <span className="text-[#FACC15]">● Temp (°C)</span>
              <span className="text-[#38BDF8]">● RH (%)</span>
              <span className="text-[#00E676]">● Pressure (bar)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {upperZones.map(z => (
              <div key={z.label} className="bg-[#061c42]/95 border border-[#7dd3fc]/60 rounded-md px-1.5 py-3 min-h-[120px] flex flex-col items-center justify-center">
                <div className="text-xs font-extrabold text-blue-100 uppercase tracking-wider mb-2">{z.label}</div>
                <div className="flex items-center justify-center gap-1">
                  <ThermometerSymbol className="w-6 h-8 shrink-0" />
                  <span className="text-base xl:text-lg font-extrabold font-mono text-[#FACC15] leading-none whitespace-nowrap">
                    {fmt(z.temp)}<span className="text-[11px] font-bold ml-0.5">°C</span>
                  </span>
                </div>
                <div className="flex items-center justify-center gap-1 mt-2">
                  <DropletSymbol className="w-4 h-5 shrink-0" />
                  <span className="text-sm xl:text-base font-bold font-mono text-[#38BDF8] leading-none whitespace-nowrap">
                    {fmt(z.rh)}<span className="text-[11px] ml-0.5">%</span>
                  </span>
                </div>
              </div>
            ))}
            <div className="bg-[#061c42]/95 border border-yellow-300/70 rounded-md px-1.5 py-3 min-h-[120px] flex flex-col items-center justify-center">
              <div className="text-xs font-extrabold text-blue-100 uppercase tracking-wider mb-2">AVG TEMP</div>
              <div className="flex items-center justify-center gap-1">
                <ThermometerSymbol className="w-7 h-9 shrink-0" />
                <span className="text-base xl:text-lg font-extrabold font-mono text-[#FACC15] leading-none whitespace-nowrap">
                  {fmt(upperAvg)}<span className="text-[11px] font-bold ml-0.5">°C</span>
                </span>
              </div>
            </div>
            <div className="bg-[#061c42]/95 border border-emerald-300/70 rounded-md px-1.5 py-3 min-h-[120px] flex flex-col items-center justify-center">
              <div className="text-xs font-extrabold text-blue-100 uppercase tracking-wider mb-2">PRESSURE</div>
              <div className="flex items-center justify-center gap-1.5">
                <FanWheelSymbol className="w-9 h-9 shrink-0" />
                <div className="text-left">
                  <div className="text-lg xl:text-xl font-extrabold font-mono text-[#FACC15] leading-none whitespace-nowrap">{fmt(upperPress, 2)}</div>
                  <div className="text-[11px] font-bold text-slate-200 uppercase leading-none mt-1">bar</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LOWER TUNNEL (BOTTOM) */}
        <div className="scada-card rounded-lg p-3.5 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 border-b border-blue-400/40 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#38BDF8] shrink-0" />
              <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                LOWER TUNNEL (BOTTOM — PASS 2)
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold whitespace-nowrap">
              <span className="text-[#FACC15]">● Temp (°C)</span>
              <span className="text-[#38BDF8]">● RH (%)</span>
              <span className="text-[#00E676]">● Pressure (bar)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {lowerZones.map(z => (
              <div key={z.label} className="bg-[#061c42]/95 border border-[#7dd3fc]/60 rounded-md px-1.5 py-3 min-h-[120px] flex flex-col items-center justify-center">
                <div className="text-xs font-extrabold text-blue-100 uppercase tracking-wider mb-2">{z.label}</div>
                <div className="flex items-center justify-center gap-1">
                  <ThermometerSymbol className="w-6 h-8 shrink-0" />
                  <span className="text-base xl:text-lg font-extrabold font-mono text-[#FACC15] leading-none whitespace-nowrap">
                    {fmt(z.temp)}<span className="text-[11px] font-bold ml-0.5">°C</span>
                  </span>
                </div>
                <div className="flex items-center justify-center gap-1 mt-2">
                  <DropletSymbol className="w-4 h-5 shrink-0" />
                  <span className="text-sm xl:text-base font-bold font-mono text-[#38BDF8] leading-none whitespace-nowrap">
                    {fmt(z.rh)}<span className="text-[11px] ml-0.5">%</span>
                  </span>
                </div>
              </div>
            ))}
            <div className="bg-[#061c42]/95 border border-yellow-300/70 rounded-md px-1.5 py-3 min-h-[120px] flex flex-col items-center justify-center">
              <div className="text-xs font-extrabold text-blue-100 uppercase tracking-wider mb-2">AVG TEMP</div>
              <div className="flex items-center justify-center gap-1">
                <ThermometerSymbol className="w-7 h-9 shrink-0" />
                <span className="text-base xl:text-lg font-extrabold font-mono text-[#FACC15] leading-none whitespace-nowrap">
                  {fmt(lowerAvg)}<span className="text-[11px] font-bold ml-0.5">°C</span>
                </span>
              </div>
            </div>
            <div className="bg-[#061c42]/95 border border-emerald-300/70 rounded-md px-1.5 py-3 min-h-[120px] flex flex-col items-center justify-center">
              <div className="text-xs font-extrabold text-blue-100 uppercase tracking-wider mb-2">PRESSURE</div>
              <div className="flex items-center justify-center gap-1.5">
                <FanWheelSymbol className="w-9 h-9 shrink-0" />
                <div className="text-left">
                  <div className="text-lg xl:text-xl font-extrabold font-mono text-[#FACC15] leading-none whitespace-nowrap">{fmt(lowerPress, 2)}</div>
                  <div className="text-[11px] font-bold text-slate-200 uppercase leading-none mt-1">bar</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
