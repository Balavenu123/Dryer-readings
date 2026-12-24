import React from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';

function formatVal(val) {
  return val != null ? val : '####';
}

const CHAMBER_X = [118, 434, 750];
const CHAMBER_WIDTH = 292;
const ROLLER_OFFSETS = [22, 54, 86, 118, 150, 182, 214, 246, 272];

function BlowerAssembly({ cx, cy, isRunning, idPrefix }) {
  return (
    <g>
      {/* Blower mounting flange & duct stub */}
      <rect
        x={cx < 500 ? cx + 18 : cx - 44}
        y={cy - 22}
        width="26"
        height="44"
        fill={`url(#${idPrefix}-pipeH)`}
        stroke="#475569"
        strokeWidth="1.5"
      />
      {/* Volute Fan Scroll Housing */}
      <circle
        cx={cx}
        cy={cy}
        r="34"
        fill={`url(#${idPrefix}-steel)`}
        stroke="#475569"
        strokeWidth="2.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r="24"
        fill="#0B111E"
        stroke="#64748B"
        strokeWidth="2"
      />
      {/* Rotating Impeller Blades */}
      <g>
        {isRunning && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${cx} ${cy}`}
            to={`360 ${cx} ${cy}`}
            dur="1.6s"
            repeatCount="indefinite"
          />
        )}
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <line
            key={deg}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos((deg * Math.PI) / 180) * 20}
            y2={cy + Math.sin((deg * Math.PI) / 180) * 20}
            stroke={isRunning ? '#38BDF8' : '#64748B'}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
      </g>
      {/* Center Hub & Bolts */}
      <circle
        cx={cx}
        cy={cy}
        r="8"
        fill={`url(#${idPrefix}-steel)`}
        stroke="#94A3B8"
        strokeWidth="1.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r="3"
        fill={isRunning ? '#00FF66' : '#64748B'}
      />
    </g>
  );
}

function DesktopTunnelSvgLayer({ tunnel, yOffset, isRunning, idPrefix }) {
  const manifoldY = yOffset;
  const chamberTop = yOffset + 54;
  const chamberHeight = 174;
  const windowTop = chamberTop + 118;
  const bedY = windowTop + 14;
  const rollerY = bedY + 23;

  const pressureNum = Number(tunnel.pressureValue);
  const pressureRatio = Number.isFinite(pressureNum)
    ? Math.max(0, Math.min(1, pressureNum / 4.0))
    : 0;
  const gaugeAngle = -120 + pressureRatio * 240;

  return (
    <g>
      {/* Side Insulated Supply Plenums & Centrifugal Blowers */}
      <rect
        x="52"
        y={yOffset + 22}
        width="44"
        height="190"
        rx="3"
        fill={`url(#${idPrefix}-pipeV)`}
        stroke="#475569"
        strokeWidth="2"
      />
      <rect
        x="1064"
        y={yOffset + 22}
        width="44"
        height="190"
        rx="3"
        fill={`url(#${idPrefix}-pipeV)`}
        stroke="#475569"
        strokeWidth="2"
      />
      {/* Connecting Collar Flanges */}
      <rect
        x="92"
        y={yOffset + 46}
        width="10"
        height="142"
        fill="#475569"
        stroke="#94A3B8"
        strokeWidth="1"
      />
      <rect
        x="1058"
        y={yOffset + 46}
        width="10"
        height="142"
        fill="#475569"
        stroke="#94A3B8"
        strokeWidth="1"
      />

      <BlowerAssembly
        cx={46}
        cy={yOffset + 116}
        isRunning={isRunning}
        idPrefix={idPrefix}
      />
      <BlowerAssembly
        cx={1114}
        cy={yOffset + 116}
        isRunning={isRunning}
        idPrefix={idPrefix}
      />

      {/* Outer Heavy Steel Dryer Housing */}
      <rect
        x="100"
        y={yOffset}
        width="960"
        height="238"
        rx="4"
        fill={`url(#${idPrefix}-wall)`}
        stroke="#94A3B8"
        strokeWidth="2.5"
      />
      {/* Corrugated Sheet-Metal Overlay */}
      <rect
        x="102"
        y={yOffset + 2}
        width="956"
        height="234"
        fill={`url(#${idPrefix}-rib)`}
        opacity="0.45"
      />

      {/* Top Steel Header Beam / Manifold */}
      <rect
        x="101"
        y={manifoldY + 1}
        width="958"
        height="46"
        fill={`url(#${idPrefix}-beam)`}
      />
      <line
        x1="100"
        y1={manifoldY + 47}
        x2="1060"
        y2={manifoldY + 47}
        stroke="#94A3B8"
        strokeWidth="2"
      />

      {/* Tunnel Nameplate */}
      <rect
        x="118"
        y={manifoldY + 9}
        width="276"
        height="30"
        rx="2"
        fill="#0B111E"
        stroke="#475569"
        strokeWidth="1.5"
      />
      <circle
        cx="134"
        cy={manifoldY + 24}
        r="5"
        fill={isRunning ? '#00FF66' : '#EF4444'}
      />
      <text
        x="148"
        y={manifoldY + 29}
        fill="#38BDF8"
        fontSize="14.5"
        fontWeight="700"
        letterSpacing="2"
      >
        {tunnel.title}
      </text>
      <rect
        x="318"
        y={manifoldY + 14}
        width="68"
        height="20"
        rx="2"
        fill="#1E293B"
        stroke="#475569"
        strokeWidth="1"
      />
      <text
        x="352"
        y={manifoldY + 28}
        textAnchor="middle"
        fill="#E2E8F0"
        fontSize="10"
        fontWeight="700"
        letterSpacing="1.2"
      >
        {tunnel.passLabel}
      </text>

      {/* Tunnel-level Primary Gauges: AVG TEMP + Dial PRESSURE */}
      <g transform={`translate(566, ${manifoldY + 7})`}>
        <rect
          x="0"
          y="0"
          width="216"
          height="33"
          rx="2"
          fill="#05080F"
          stroke="#64748B"
          strokeWidth="1.5"
        />
        <text
          x="12"
          y="20"
          fill="#94A3B8"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="1"
        >
          AVG TEMP
        </text>
        <text
          x="180"
          y="22"
          textAnchor="end"
          fill="#00FF66"
          fontSize="17"
          fontWeight="700"
        >
          {formatVal(tunnel.avgValue)}
        </text>
        <text x="186" y="21" fill="#CBD5E1" fontSize="11">
          °C
        </text>
      </g>

      <g transform={`translate(794, ${manifoldY + 7})`}>
        <rect
          x="0"
          y="0"
          width="248"
          height="33"
          rx="2"
          fill="#05080F"
          stroke="#64748B"
          strokeWidth="1.5"
        />
        {/* Miniature Analog Dial Gauge */}
        <circle
          cx="20"
          cy="16.5"
          r="11.5"
          fill="#0F172A"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
        <line
          x1="20"
          y1="16.5"
          x2={20 + Math.sin((gaugeAngle * Math.PI) / 180) * 8}
          y2={16.5 - Math.cos((gaugeAngle * Math.PI) / 180) * 8}
          stroke="#FBBF24"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="20" cy="16.5" r="2" fill="#E2E8F0" />

        <text
          x="39"
          y="20"
          fill="#94A3B8"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="1"
        >
          PRESSURE
        </text>
        <text
          x="198"
          y="22"
          textAnchor="end"
          fill="#FBBF24"
          fontSize="17"
          fontWeight="700"
        >
          {formatVal(tunnel.pressureValue)}
        </text>
        <text x="203" y="21" fill="#CBD5E1" fontSize="10">
          mmWc
        </text>
      </g>

      {/* Three Insulated Chamber Bays: START | MID | END */}
      {tunnel.sections.map((section, idx) => {
        const x = CHAMBER_X[idx];
        const centerX = x + CHAMBER_WIDTH / 2;

        return (
          <g key={section.key}>
            {/* Recessed Bay Frame */}
            <rect
              x={x}
              y={chamberTop}
              width={CHAMBER_WIDTH}
              height={chamberHeight}
              rx="2"
              fill={
                isRunning
                  ? `url(#${idPrefix}-chamberWarm)`
                  : `url(#${idPrefix}-chamberCool)`
              }
              stroke="#475569"
              strokeWidth="2"
            />

            {/* Vertical Bolted Steel Pilaster / Rib between Bays */}
            {idx > 0 && (
              <g>
                <rect
                  x={x - 24}
                  y={chamberTop - 6}
                  width="24"
                  height={chamberHeight + 12}
                  fill={`url(#${idPrefix}-steel)`}
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                {[12, 48, 86, 124, 162].map((ry) => (
                  <g key={ry}>
                    <circle cx={x - 18} cy={chamberTop + ry} r="1.7" fill="#E2E8F0" />
                    <circle cx={x - 6} cy={chamberTop + ry} r="1.7" fill="#E2E8F0" />
                  </g>
                ))}
              </g>
            )}

            {/* Stainless Sensor Probe Gland & Stem */}
            <rect
              x={centerX - 10}
              y={chamberTop - 5}
              width="20"
              height="6"
              fill="#94A3B8"
              stroke="#334155"
              strokeWidth="1"
            />
            <line
              x1={centerX}
              y1={chamberTop + 1}
              x2={centerX}
              y2={chamberTop + 16}
              stroke="#CBD5E1"
              strokeWidth="3"
            />
            <circle
              cx={centerX}
              cy={chamberTop + 17}
              r="4.5"
              fill={isRunning ? '#00FF66' : '#64748B'}
              stroke="#05080F"
              strokeWidth="1"
            />

            {/* Bay Plate Label */}
            <rect
              x={centerX - 56}
              y={chamberTop + 23}
              width="112"
              height="19"
              rx="2"
              fill="#1E293B"
              stroke="#64748B"
              strokeWidth="1.2"
            />
            <text
              x={centerX}
              y={chamberTop + 36.5}
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="11"
              fontWeight="700"
              letterSpacing="2"
            >
              {section.name}
            </text>

            {/* Beveled Digital Instrument Panel Inside the Section */}
            <g
              transform={`translate(${x + 14}, ${chamberTop + 47})`}
              filter={`url(#${idPrefix}-shadow)`}
            >
              {/* TEMP Readout */}
              <rect
                x="0"
                y="0"
                width="264"
                height="30"
                rx="2"
                fill="#04070D"
                stroke="#475569"
                strokeWidth="1.5"
              />
              <rect x="2" y="2" width="4" height="26" fill="#00FF66" opacity="0.85" />
              <text
                x="14"
                y="19"
                fill="#94A3B8"
                fontSize="10.5"
                fontWeight="700"
                letterSpacing="1.2"
              >
                TEMP
              </text>
              <text
                x="230"
                y="21"
                textAnchor="end"
                fill="#00FF66"
                fontSize="18.5"
                fontWeight="700"
              >
                {formatVal(section.temp)}
              </text>
              <text x="237" y="20" fill="#CBD5E1" fontSize="11">
                °C
              </text>

              {/* RH Readout */}
              <rect
                x="0"
                y="35"
                width="264"
                height="30"
                rx="2"
                fill="#04070D"
                stroke="#475569"
                strokeWidth="1.5"
              />
              <rect x="2" y="37" width="4" height="26" fill="#38BDF8" opacity="0.85" />
              <text
                x="14"
                y="54"
                fill="#94A3B8"
                fontSize="10.5"
                fontWeight="700"
                letterSpacing="1.2"
              >
                RH
              </text>
              <text
                x="230"
                y="56"
                textAnchor="end"
                fill="#38BDF8"
                fontSize="18.5"
                fontWeight="700"
              >
                {formatVal(section.rh)}
              </text>
              <text x="237" y="55" fill="#CBD5E1" fontSize="11">
                %
              </text>
            </g>

            {/* Realistic Inspection Window showing Heated Product Bed & Rollers */}
            <rect
              x={x + 10}
              y={windowTop}
              width={CHAMBER_WIDTH - 20}
              height="48"
              rx="2"
              fill="#070B13"
              stroke="#64748B"
              strokeWidth="2"
            />
            {/* Warm Interior Backlight */}
            {isRunning && (
              <rect
                x={x + 12}
                y={windowTop + 2}
                width={CHAMBER_WIDTH - 24}
                height="16"
                fill={`url(#${idPrefix}-heatGlow)`}
              />
            )}
            {/* Product / Grain Bed */}
            <rect
              x={x + 12}
              y={bedY}
              width={CHAMBER_WIDTH - 24}
              height="16"
              fill={isRunning ? `url(#${idPrefix}-grain)` : '#1E293B'}
            />
            {/* Perforated Stainless Belt Track */}
            <line
              x1={x + 12}
              y1={bedY + 16}
              x2={x + CHAMBER_WIDTH - 12}
              y2={bedY + 16}
              stroke="#94A3B8"
              strokeWidth="2.5"
            />
            {/* Conveyor Rollers with Axle Bearings */}
            {ROLLER_OFFSETS.map((offset) => (
              <g key={offset}>
                <circle
                  cx={x + offset}
                  cy={rollerY}
                  r="5.5"
                  fill={`url(#${idPrefix}-steel)`}
                  stroke="#334155"
                  strokeWidth="1.5"
                />
                <circle cx={x + offset} cy={rollerY} r="1.8" fill="#0F172A" />
              </g>
            ))}
            {/* Glass Reflection Glare */}
            <polygon
              points={`${x + 14},${windowTop + 2} ${x + 70},${windowTop + 2} ${x + 42},${windowTop + 46} ${x + 14},${windowTop + 46}`}
              fill="#FFFFFF"
              opacity="0.04"
            />
          </g>
        );
      })}
    </g>
  );
}

function MobileTunnelSketch({ tunnel, isRunning, idPrefix }) {
  return (
    <div className="bg-[#111827] border-2 border-[#64748B] shadow-xl overflow-hidden">
      {/* Realistic 3D-shaded Dryer Roof & Twin Exhaust Chimneys */}
      <svg
        viewBox="0 0 360 52"
        className="w-full h-13 block bg-[#0B101B] border-b-2 border-[#475569]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${idPrefix}-mPipe`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="35%" stopColor="#94A3B8" />
            <stop offset="70%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-mHood`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        {/* Left Chimney & Hood */}
        <rect
          x="64"
          y="7"
          width="24"
          height="19"
          fill={`url(#${idPrefix}-mPipe)`}
          stroke="#64748B"
          strokeWidth="1.5"
        />
        <line x1="60" y1="7" x2="92" y2="7" stroke="#CBD5E1" strokeWidth="2.5" />
        <polygon
          points="34,52 54,26 98,26 118,52"
          fill={`url(#${idPrefix}-mHood)`}
          stroke="#64748B"
          strokeWidth="1.5"
        />

        {/* Right Chimney & Hood */}
        <rect
          x="272"
          y="7"
          width="24"
          height="19"
          fill={`url(#${idPrefix}-mPipe)`}
          stroke="#64748B"
          strokeWidth="1.5"
        />
        <line x1="268" y1="7" x2="300" y2="7" stroke="#CBD5E1" strokeWidth="2.5" />
        <polygon
          points="242,52 262,26 306,26 326,52"
          fill={`url(#${idPrefix}-mHood)`}
          stroke="#64748B"
          strokeWidth="1.5"
        />

        <rect
          x="128"
          y="22"
          width="104"
          height="22"
          rx="2"
          fill="#0F172A"
          stroke="#475569"
          strokeWidth="1.2"
        />
        <text
          x="180"
          y="37"
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.8"
        >
          {tunnel.passLabel}
        </text>
      </svg>

      {/* Brushed Steel Tunnel Header + Avg Temp & Pressure */}
      <div className="bg-gradient-to-b from-[#293548] to-[#172030] border-b-2 border-[#64748B] px-3 py-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isRunning
                  ? 'bg-[#00FF66] shadow-[0_0_6px_#00FF66] animate-pulse'
                  : 'bg-[#EF4444]'
              }`}
            />
            <span className="text-xs font-bold tracking-[0.18em] text-[#38BDF8] uppercase">
              {tunnel.title}
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 bg-[#090E17] border border-[#475569] text-[#CBD5E1] uppercase tracking-widest">
            {tunnel.passLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#04070D] border border-[#475569] px-2.5 py-1.5 flex items-baseline justify-between">
            <span className="text-[10px] font-bold text-[#94A3B8] uppercase">AVG TEMP</span>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-bold text-[#00FF66] tabular-nums">
                {formatVal(tunnel.avgValue)}
              </span>
              <span className="text-[10px] text-[#CBD5E1]">°C</span>
            </div>
          </div>
          <div className="bg-[#04070D] border border-[#475569] px-2.5 py-1.5 flex items-baseline justify-between">
            <span className="text-[10px] font-bold text-[#94A3B8] uppercase">PRESS</span>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-bold text-[#FBBF24] tabular-nums">
                {formatVal(tunnel.pressureValue)}
              </span>
              <span className="text-[10px] text-[#CBD5E1]">mmWc</span>
            </div>
          </div>
        </div>
      </div>

      {/* Realistic Tunnel Sections (Start / Mid / End) */}
      <div className="divide-y-2 divide-[#475569] bg-[#131C2B]">
        {tunnel.sections.map((section) => (
          <div key={section.key} className="px-3 pt-2.5 pb-2.5 flex flex-col gap-2">
            {/* Sensor Probe Gland & Section Label */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isRunning ? 'bg-[#00FF66]' : 'bg-[#64748B]'
                  }`}
                />
                <span className="text-xs font-bold tracking-[0.18em] text-white uppercase">
                  {section.name} SECTION
                </span>
              </div>
              <span className="text-[10px] tracking-widest text-[#94A3B8] uppercase">
                {section.zoneCode}
              </span>
            </div>

            {/* Beveled Instrument Readouts */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#04070D] border border-[#475569] border-l-4 border-l-[#00FF66] px-2.5 py-2 flex items-baseline justify-between">
                <span className="text-[10px] font-bold text-[#94A3B8] uppercase">TEMP</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-[#00FF66] tabular-nums">
                    {formatVal(section.temp)}
                  </span>
                  <span className="text-[10px] text-[#CBD5E1]">°C</span>
                </div>
              </div>
              <div className="bg-[#04070D] border border-[#475569] border-l-4 border-l-[#38BDF8] px-2.5 py-2 flex items-baseline justify-between">
                <span className="text-[10px] font-bold text-[#94A3B8] uppercase">RH</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-[#38BDF8] tabular-nums">
                    {formatVal(section.rh)}
                  </span>
                  <span className="text-[10px] text-[#CBD5E1]">%</span>
                </div>
              </div>
            </div>

            {/* Realistic Inspection Window: Granular Bed + Mesh + Rollers */}
            <svg viewBox="0 0 340 28" className="w-full h-7 block" aria-hidden="true">
              <rect
                x="0"
                y="0"
                width="340"
                height="28"
                rx="2"
                fill="#070B13"
                stroke="#475569"
                strokeWidth="1.5"
              />
              <rect
                x="2"
                y="6"
                width="336"
                height="10"
                fill={isRunning ? '#D97706' : '#1E293B'}
                opacity={isRunning ? '0.9' : '0.65'}
              />
              {isRunning && (
                <line
                  x1="4"
                  y1="11"
                  x2="336"
                  y2="11"
                  stroke="#FDE68A"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                  opacity="0.7"
                />
              )}
              <line x1="2" y1="17" x2="338" y2="17" stroke="#94A3B8" strokeWidth="2" />
              {[18, 52, 86, 120, 154, 188, 222, 256, 290, 322].map((cx) => (
                <g key={cx}>
                  <circle
                    cx={cx}
                    cy="22.5"
                    r="3.8"
                    fill="#475569"
                    stroke="#94A3B8"
                    strokeWidth="1"
                  />
                  <circle cx={cx} cy="22.5" r="1.2" fill="#0F172A" />
                </g>
              ))}
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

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
  const idPrefix = `dryer${dryer.dryerId}`;

  const tunnels = [
    {
      title: 'UPPER TUNNEL',
      passLabel: 'PASS - 1',
      avgValue: tempRh.topTunnelAvgTemp,
      pressureValue: tempRh.topTunnelPressure,
      sections: [
        {
          key: 'upper-start',
          name: 'START',
          zoneCode: 'ZONE 1',
          temp: tempRh.topTunnelStartTemp,
          rh: tempRh.topTunnelStartHumidity,
        },
        {
          key: 'upper-mid',
          name: 'MID',
          zoneCode: 'ZONE 2',
          temp: tempRh.topTunnelMidTemp,
          rh: tempRh.topTunnelMidHumidity,
        },
        {
          key: 'upper-end',
          name: 'END',
          zoneCode: 'ZONE 3',
          temp: tempRh.topTunnelEndTemp,
          rh: tempRh.topTunnelEndHumidity,
        },
      ],
    },
    {
      title: 'LOWER TUNNEL',
      passLabel: 'PASS - 2',
      avgValue: tempRh.bottomTunnelAvgTemp,
      pressureValue: tempRh.bottomTunnelPressure,
      sections: [
        {
          key: 'lower-start',
          name: 'START',
          zoneCode: 'ZONE 1',
          temp: tempRh.bottomTunnelStartTemp,
          rh: tempRh.bottomTunnelStartHumidity,
        },
        {
          key: 'lower-mid',
          name: 'MID',
          zoneCode: 'ZONE 2',
          temp: tempRh.bottomTunnelMidTemp,
          rh: tempRh.bottomTunnelMidHumidity,
        },
        {
          key: 'lower-end',
          name: 'END',
          zoneCode: 'ZONE 3',
          temp: tempRh.bottomTunnelEndTemp,
          rh: tempRh.bottomTunnelEndHumidity,
        },
      ],
    },
  ];

  return (
    <div className="min-h-full bg-[#090E17] p-3 sm:p-5 md:p-6 text-[#E2E8F0] font-mono flex flex-col items-center gap-4 overflow-y-auto">
      {/* SCADA Unit Header Bar */}
      <div className="w-full max-w-[1200px] bg-[#111827] border-2 border-[#334155] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`w-3 h-3 rounded-sm shrink-0 ${
              isRunning
                ? 'bg-[#00FF66] shadow-[0_0_8px_#00FF66]'
                : 'bg-[#EF4444] shadow-[0_0_8px_#EF4444]'
            }`}
          />
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold tracking-wider uppercase text-white leading-tight">
              {dryer.name}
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

      {/* Desktop / Tablet Realistic Double-Pass Dryer Tunnel Sketch */}
      <section className="hidden sm:block w-full max-w-[1200px] bg-[#0B101B] border border-[#334155] p-3 shadow-2xl">
        <svg
          viewBox="0 0 1160 695"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Realistic Double-Pass Tunnel Dryer Schematic"
        >
          <defs>
            {/* Brushed Steel Structural Gradient */}
            <linearGradient id={`${idPrefix}-steel`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="30%" stopColor="#64748B" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="75%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>

            {/* Horizontal Steel Beam Gradient */}
            <linearGradient id={`${idPrefix}-beam`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="45%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>

            {/* Cylindrical Pipe Shading (Vertical & Horizontal) */}
            <linearGradient id={`${idPrefix}-pipeV`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="28%" stopColor="#64748B" />
              <stop offset="48%" stopColor="#CBD5E1" />
              <stop offset="72%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-pipeH`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="30%" stopColor="#94A3B8" />
              <stop offset="70%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            {/* Outer Insulated Wall Panel */}
            <linearGradient id={`${idPrefix}-wall`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#263244" />
              <stop offset="50%" stopColor="#1A2434" />
              <stop offset="100%" stopColor="#111827" />
            </linearGradient>

            {/* Corrugated Steel Rib Pattern */}
            <pattern id={`${idPrefix}-rib`} width="12" height="12" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="12" stroke="#0F172A" strokeWidth="2" />
              <line x1="3" y1="0" x2="3" y2="12" stroke="#475569" strokeWidth="1" />
            </pattern>

            {/* Heated Chamber Interior Gradient */}
            <linearGradient id={`${idPrefix}-chamberWarm`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#151E2E" />
              <stop offset="72%" stopColor="#1A202C" />
              <stop offset="100%" stopColor="#2B1C0E" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-chamberCool`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E1420" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>

            {/* Heat Glow above Product Bed */}
            <linearGradient id={`${idPrefix}-heatGlow`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.28" />
            </linearGradient>

            {/* Granular Golden Product Bed Pattern */}
            <pattern id={`${idPrefix}-grain`} width="18" height="10" patternUnits="userSpaceOnUse">
              <rect width="18" height="10" fill="#B45309" />
              <circle cx="3" cy="3" r="1.8" fill="#F59E0B" />
              <circle cx="9" cy="2" r="1.5" fill="#FBBF24" />
              <circle cx="14" cy="4" r="1.8" fill="#D97706" />
              <circle cx="6" cy="7" r="1.7" fill="#FCD34D" />
              <circle cx="12" cy="8" r="1.6" fill="#F59E0B" />
              <circle cx="17" cy="7" r="1.4" fill="#D97706" />
            </pattern>

            {/* Subtle Shadow for Instrument Bezels */}
            <filter id={`${idPrefix}-shadow`} x="-5%" y="-5%" width="110%" height="115%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.55" />
            </filter>
          </defs>

          {/* Subtle Industrial Grid Backdrop */}
          <rect width="1160" height="695" fill="#090E17" />

          {/* Exhaust Stacks, Conical Rain Caps & Roof Hoods */}
          <g>
            {/* Left Exhaust Stack */}
            <rect
              x="252"
              y="26"
              width="42"
              height="32"
              fill={`url(#${idPrefix}-pipeV)`}
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <polygon
              points="240,24 273,10 306,24"
              fill={`url(#${idPrefix}-beam)`}
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <polygon
              points="206,92 242,56 304,56 340,92"
              fill={`url(#${idPrefix}-beam)`}
              stroke="#94A3B8"
              strokeWidth="2"
            />

            {/* Right Exhaust Stack */}
            <rect
              x="866"
              y="26"
              width="42"
              height="32"
              fill={`url(#${idPrefix}-pipeV)`}
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <polygon
              points="854,24 887,10 920,24"
              fill={`url(#${idPrefix}-beam)`}
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <polygon
              points="820,92 856,56 918,56 954,92"
              fill={`url(#${idPrefix}-beam)`}
              stroke="#94A3B8"
              strokeWidth="2"
            />

            {/* Animated Exhaust Vapor Wisps when Running */}
            {isRunning && (
              <g opacity="0.45">
                <path
                  d="M266,8 Q260,2 268,-4 M280,9 Q286,3 278,-3"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <animate attributeName="opacity" values="0.2;0.75;0.2" dur="2.2s" repeatCount="indefinite" />
                </path>
                <path
                  d="M880,8 Q874,2 882,-4 M894,9 Q900,3 892,-3"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <animate attributeName="opacity" values="0.2;0.75;0.2" dur="2.2s" begin="0.8s" repeatCount="indefinite" />
                </path>
              </g>
            )}

            {/* Roof Walkway / Crown Nameplate */}
            <rect
              x="415"
              y="48"
              width="330"
              height="32"
              rx="2"
              fill="#111827"
              stroke="#64748B"
              strokeWidth="2"
            />
            <text
              x="580"
              y="69"
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="12.5"
              fontWeight="700"
              letterSpacing="2.6"
            >
              DOUBLE PASS TUNNEL DRYER
            </text>
          </g>

          {/* Upper Tunnel (Pass 1) */}
          <DesktopTunnelSvgLayer
            tunnel={tunnels[0]}
            yOffset={92}
            isRunning={isRunning}
            idPrefix={idPrefix}
          />

          {/* Realistic Inter-Pass Steel Catwalk & Safety Handrail */}
          <g>
            {/* Handrail Posts */}
            {[95, 220, 345, 470, 580, 690, 815, 940, 1065].map((px) => (
              <line
                key={px}
                x1={px}
                y1="331"
                x2={px}
                y2="348"
                stroke="#EAB308"
                strokeWidth="2.5"
              />
            ))}
            {/* Top & Mid Safety Handrails */}
            <line
              x1="78"
              y1="332"
              x2="1082"
              y2="332"
              stroke="#FACC15"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="78"
              y1="340"
              x2="1082"
              y2="340"
              stroke="#CA8A04"
              strokeWidth="2"
            />
            {/* Structural Steel Deck Beam */}
            <rect
              x="76"
              y="346"
              width="1008"
              height="22"
              fill={`url(#${idPrefix}-beam)`}
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <text
              x="580"
              y="361"
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="10.5"
              fontWeight="700"
              letterSpacing="3"
            >
              INTER-PASS STRUCTURAL PLATFORM
            </text>
          </g>

          {/* Lower Tunnel (Pass 2) */}
          <DesktopTunnelSvgLayer
            tunnel={tunnels[1]}
            yOffset={368}
            isRunning={isRunning}
            idPrefix={idPrefix}
          />

          {/* Heavy Structural Steel I-Beam Legs, Cross-Bracing & Concrete Plinth */}
          <g>
            {/* Diagonal X-Bracing between Outer Support Columns */}
            <line x1="138" y1="608" x2="424" y2="668" stroke="#475569" strokeWidth="3.5" />
            <line x1="424" y1="608" x2="138" y2="668" stroke="#475569" strokeWidth="3.5" />
            <line x1="736" y1="608" x2="1022" y2="668" stroke="#475569" strokeWidth="3.5" />
            <line x1="1022" y1="608" x2="736" y2="668" stroke="#475569" strokeWidth="3.5" />

            {[138, 424, 736, 1022].map((lx) => (
              <g key={lx}>
                {/* Vertical I-Beam Column */}
                <rect
                  x={lx - 12}
                  y="606"
                  width="24"
                  height="64"
                  fill={`url(#${idPrefix}-steel)`}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                {/* Gusset Bracket */}
                <polygon
                  points={`${lx - 20},606 ${lx + 20},606 ${lx + 12},620 ${lx - 12},620`}
                  fill="#475569"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                />
                {/* Bolted Anchor Footplate */}
                <rect
                  x={lx - 24}
                  y="668"
                  width="48"
                  height="9"
                  rx="1"
                  fill="#64748B"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />
              </g>
            ))}

            {/* Industrial Concrete Foundation Base */}
            <rect
              x="54"
              y="677"
              width="1052"
              height="12"
              rx="1"
              fill="#1E293B"
              stroke="#475569"
              strokeWidth="2"
            />
          </g>
        </svg>
      </section>

      {/* Mobile Realistic Pictorial Dryer Tunnel View */}
      <section className="sm:hidden w-full flex flex-col gap-3">
        <MobileTunnelSketch
          tunnel={tunnels[0]}
          isRunning={isRunning}
          idPrefix="upper-m"
        />

        {/* Inter-pass catwalk divider */}
        <div className="flex flex-col">
          <div className="h-1 bg-[repeating-linear-gradient(90deg,#FACC15_0px,#FACC15_12px,transparent_12px,transparent_20px)]" />
          <div className="bg-gradient-to-b from-[#334155] to-[#1E293B] border border-[#64748B] px-3 py-1 text-center text-[10px] font-bold tracking-[0.2em] text-[#E2E8F0] uppercase">
            INTER-PASS PLATFORM
          </div>
        </div>

        <MobileTunnelSketch
          tunnel={tunnels[1]}
          isRunning={isRunning}
          idPrefix="lower-m"
        />

        {/* Realistic Structural Steel Legs & Concrete Pad */}
        <div className="flex flex-col">
          <div className="px-6 flex justify-between">
            <div className="w-5 h-5 bg-gradient-to-r from-[#334155] via-[#64748B] to-[#1E293B] border-x border-[#94A3B8]" />
            <div className="w-5 h-5 bg-gradient-to-r from-[#334155] via-[#64748B] to-[#1E293B] border-x border-[#94A3B8]" />
            <div className="w-5 h-5 bg-gradient-to-r from-[#334155] via-[#64748B] to-[#1E293B] border-x border-[#94A3B8]" />
          </div>
          <div className="h-2.5 bg-[#1E293B] border border-[#475569]" />
        </div>
      </section>
    </div>
  );
}
