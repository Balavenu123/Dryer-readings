import React from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';

export default function DryerDetails() {
  const { id } = useParams();
  const { telemetry, toggleDryer } = useSocket();

  const dryerId = parseInt(id) || 1;
  const dryer = telemetry.find(d => d.dryerId === dryerId) || telemetry[0];

  if (!dryer) {
    return (
      <div className="p-6 text-center">
        <h3 className="font-headline-md text-error">Dryer not found</h3>
      </div>
    );
  }

  const isRunning = dryer.status === 'Running';
  const tempRh = dryer.tempRh || {};

  const formatVal = (val) => (val != null ? val : '####');

  const upperTunnelTags = [
    { label: 'UPPER TUNNEL START TEMP', value: tempRh.topTunnelStartTemp, unit: '°C', color: 'text-[#00FF66]' },
    { label: 'UPPER TUNNEL START RH', value: tempRh.topTunnelStartHumidity, unit: '%', color: 'text-[#38BDF8]' },
    { label: 'UPPER TUNNEL MID TEMP', value: tempRh.topTunnelMidTemp, unit: '°C', color: 'text-[#00FF66]' },
    { label: 'UPPER TUNNEL MID RH', value: tempRh.topTunnelMidHumidity, unit: '%', color: 'text-[#38BDF8]' },
    { label: 'UPPER TUNNEL END TEMP', value: tempRh.topTunnelEndTemp, unit: '°C', color: 'text-[#00FF66]' },
    { label: 'UPPER TUNNEL END RH', value: tempRh.topTunnelEndHumidity, unit: '%', color: 'text-[#38BDF8]' },
  ];

  const lowerTunnelTags = [
    { label: 'LOWER TUNNEL START TEMP', value: tempRh.bottomTunnelStartTemp, unit: '°C', color: 'text-[#00FF66]' },
    { label: 'LOWER TUNNEL START RH', value: tempRh.bottomTunnelStartHumidity, unit: '%', color: 'text-[#38BDF8]' },
    { label: 'LOWER TUNNEL MID TEMP', value: tempRh.bottomTunnelMidTemp, unit: '°C', color: 'text-[#00FF66]' },
    { label: 'LOWER TUNNEL MID RH', value: tempRh.bottomTunnelMidHumidity, unit: '%', color: 'text-[#38BDF8]' },
    { label: 'LOWER TUNNEL END TEMP', value: tempRh.bottomTunnelEndTemp, unit: '°C', color: 'text-[#00FF66]' },
    { label: 'LOWER TUNNEL END RH', value: tempRh.bottomTunnelEndHumidity, unit: '%', color: 'text-[#38BDF8]' },
  ];

  const tunnels = [
    {
      title: 'UPPER TUNNEL',
      avgLabel: 'UPPER TUNNEL AVERAGE TEMP',
      avgValue: tempRh.topTunnelAvgTemp,
      pressureLabel: 'UPPER TUNNEL PRESSURE',
      pressureValue: tempRh.topTunnelPressure,
      startTemp: tempRh.topTunnelStartTemp,
      midTemp: tempRh.topTunnelMidTemp,
      endTemp: tempRh.topTunnelEndTemp,
      rows: upperTunnelTags,
    },
    {
      title: 'LOWER TUNNEL',
      avgLabel: 'LOWER TUNNEL AVERAGE TEMP',
      avgValue: tempRh.bottomTunnelAvgTemp,
      pressureLabel: 'LOWER TUNNEL PRESSURE',
      pressureValue: tempRh.bottomTunnelPressure,
      startTemp: tempRh.bottomTunnelStartTemp,
      midTemp: tempRh.bottomTunnelMidTemp,
      endTemp: tempRh.bottomTunnelEndTemp,
      rows: lowerTunnelTags,
    },
  ];

  return (
    <div className="min-h-full bg-[#090E17] p-3 sm:p-5 md:p-6 text-[#E2E8F0] font-mono flex flex-col items-center gap-4 overflow-y-auto">
      {/* SCADA Unit Header Bar */}
      <div className="w-full max-w-[1260px] bg-[#111827] border-2 border-[#334155] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`w-3 h-3 rounded-sm shrink-0 ${isRunning ? 'bg-[#00FF66] shadow-[0_0_8px_#00FF66]' : 'bg-[#EF4444] shadow-[0_0_8px_#EF4444]'}`}></span>
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold tracking-wider uppercase text-white leading-tight">
              Aishwarya Dryer 3
            </span>
            <span className="text-[11px] tracking-widest uppercase text-[#94A3B8]">
              SCADA monitoring system
            </span>
          </div>
        </div>

        <button
          onClick={() => toggleDryer(dryer.dryerId)}
          className={`px-4 py-1.5 text-xs font-bold uppercase tracking-widest border-2 cursor-pointer transition-all ${
            isRunning
              ? 'bg-[#052E16] border-[#00FF66] text-[#00FF66] shadow-[0_0_10px_rgba(0,255,102,0.2)]'
              : 'bg-[#450A0A] border-[#EF4444] text-[#EF4444]'
          }`}
        >
          STATUS: {dryer.status}
        </button>
      </div>

      {/* Two SCADA Tunnel Panels */}
      <div className="w-full max-w-[1260px] grid grid-cols-1 lg:grid-cols-2 gap-5">
        {tunnels.map((tunnel) => (
          <section
            key={tunnel.title}
            className="bg-[#111827] border-2 border-[#334155] flex flex-col shadow-xl"
          >
            {/* Panel Title Bar */}
            <div className="bg-[#1E293B] border-b-2 border-[#334155] px-4 py-2.5 flex items-center justify-between">
              <span className="text-sm font-bold tracking-[0.18em] text-[#38BDF8] uppercase">
                {tunnel.title}
              </span>
              <span className="text-[10px] tracking-widest uppercase px-2 py-0.5 bg-[#090E17] border border-[#334155] text-[#94A3B8]">
                LIVE TELEMETRY
              </span>
            </div>

            <div className="p-4 flex flex-col gap-4">
              {/* Top Primary Readouts: Average Temp & Pressure */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#05080F] border border-[#334155] p-3 flex flex-col justify-between">
                  <span className="text-[11px] font-bold tracking-widest text-[#E2E8F0] uppercase">
                    {tunnel.avgLabel}
                  </span>
                  <div className="mt-2 flex items-baseline justify-end gap-1.5">
                    <span className="text-2xl font-bold text-[#00FF66] tabular-nums drop-shadow-[0_0_6px_rgba(0,255,102,0.35)]">
                      {formatVal(tunnel.avgValue)}
                    </span>
                    <span className="text-xs text-[#CBD5E1]">°C</span>
                  </div>
                </div>

                <div className="bg-[#05080F] border border-[#334155] p-3 flex flex-col justify-between">
                  <span className="text-[11px] font-bold tracking-widest text-[#E2E8F0] uppercase">
                    {tunnel.pressureLabel}
                  </span>
                  <div className="mt-2 flex items-baseline justify-end gap-1.5">
                    <span className="text-2xl font-bold text-[#FBBF24] tabular-nums drop-shadow-[0_0_6px_rgba(251,191,36,0.35)]">
                      {formatVal(tunnel.pressureValue)}
                    </span>
                    <span className="text-xs text-[#CBD5E1]">mmWc</span>
                  </div>
                </div>
              </div>

              {/* SCADA Tunnel Flow Mimic Strip */}
              <div className="bg-[#070B14] border border-[#1E293B] px-3 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-col items-center flex-1">
                  <span className="text-[#CBD5E1] font-bold text-[10px] tracking-wider uppercase">START</span>
                  <span className="text-[#00FF66] font-bold tabular-nums">{formatVal(tunnel.startTemp)}°C</span>
                </div>
                <span className={`text-sm font-bold ${isRunning ? 'text-[#38BDF8] animate-pulse' : 'text-[#475569]'}`}>──▶</span>
                <div className="flex flex-col items-center flex-1">
                  <span className="text-[#CBD5E1] font-bold text-[10px] tracking-wider uppercase">MID</span>
                  <span className="text-[#00FF66] font-bold tabular-nums">{formatVal(tunnel.midTemp)}°C</span>
                </div>
                <span className={`text-sm font-bold ${isRunning ? 'text-[#38BDF8] animate-pulse' : 'text-[#475569]'}`}>──▶</span>
                <div className="flex flex-col items-center flex-1">
                  <span className="text-[#CBD5E1] font-bold text-[10px] tracking-wider uppercase">END</span>
                  <span className="text-[#00FF66] font-bold tabular-nums">{formatVal(tunnel.endTemp)}°C</span>
                </div>
              </div>

              {/* Zone Digital Readout Table */}
              <div className="border border-[#334155] divide-y divide-[#1E293B]">
                {tunnel.rows.map((tag) => (
                  <div
                    key={tag.label}
                    className="px-3 py-2.5 flex items-center justify-between gap-3 bg-[#0D1320] hover:bg-[#151E30] transition-colors"
                  >
                    <span className="text-xs font-bold tracking-wider text-white uppercase">
                      {tag.label}
                    </span>
                    <div className="bg-[#05080F] border border-[#1E293B] px-3 py-1 min-w-[112px] flex items-baseline justify-end gap-1.5 shrink-0">
                      <span className={`text-base font-bold tabular-nums ${tag.color}`}>
                        {formatVal(tag.value)}
                      </span>
                      <span className="text-[11px] text-[#94A3B8] w-5 text-left">{tag.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
