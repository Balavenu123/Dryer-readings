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
  const bin = dryer.binStatus || {};
  const tempRh = dryer.tempRh || {};

  const formatVal = (val, dataType) => {
    if (val == null) return '####';
    if (dataType === 'Word') return Math.round(val);
    return val;
  };

  const upperTunnelTags = [
    { label: 'UPPER TUNNEL PRESSURE (mmWc)', address: 'MD314', dataType: 'Float', value: tempRh.topTunnelPressure, unit: 'mmWc' },
    { label: 'UPPER TUNNEL TEMP (°C)', address: 'MD314', dataType: 'Float', value: tempRh.topTunnelStartTemp, unit: '°C' },
    { label: 'UPPER TUNNEL START RH (%)', address: 'MD310', dataType: 'Float', value: tempRh.topTunnelStartHumidity, unit: '%' },
    { label: 'UPPER TUNNEL MID TEMP (°C)', address: 'MD320', dataType: 'Float', value: tempRh.topTunnelMidTemp, unit: '°C' },
    { label: 'UPPER TUNNEL MID RH(%)', address: 'MD316', dataType: 'Float', value: tempRh.topTunnelMidHumidity, unit: '%' },
    { label: 'UPPER TUNNEL END TEMP (°C)', address: 'MD320', dataType: 'Float', value: tempRh.topTunnelEndTemp, unit: '°C' },
    { label: 'UPPER TUNNEL END RH(%)', address: 'MD316', dataType: 'Float', value: tempRh.topTunnelEndHumidity, unit: '%' },
  ];

  const lowerTunnelTags = [
    { label: 'LOWER TUNNEL PRESSURE (mmWc)', address: 'MD332', dataType: 'Float', value: tempRh.bottomTunnelPressure, unit: 'mmWc' },
    { label: 'LOWER TUNNEL START TEMP (°C)', address: 'MD314', dataType: 'Float', value: tempRh.bottomTunnelStartTemp, unit: '°C' },
    { label: 'LOWER TUNNEL START RH(%)', address: 'MD310', dataType: 'Float', value: tempRh.bottomTunnelStartHumidity, unit: '%' },
    { label: 'LOWER TUNNEL MID TEMP (°C)', address: 'MD320', dataType: 'Float', value: tempRh.bottomTunnelMidTemp, unit: '°C' },
    { label: 'LOWER TUNNEL MID RH(%)', address: 'MD316', dataType: 'Float', value: tempRh.bottomTunnelMidHumidity, unit: '%' },
    { label: 'LOWER TUNNEL END TEMP(°C)', address: 'MD328', dataType: 'Float', value: tempRh.bottomTunnelEndTemp, unit: '°C' },
    { label: 'LOWER TUNNEL END RH (%)', address: 'MD324', dataType: 'Float', value: tempRh.bottomTunnelEndHumidity, unit: '%' },
  ];

  const binTags = [
    { label: 'UP AIR BINS', address: 'MW320', dataType: 'Word', value: bin.upAirUnderProcess, unit: '' },
    { label: 'DOWN AIR BINS', address: 'MW324', dataType: 'Word', value: bin.downAirUnderProcess, unit: '' },
    { label: 'EMPTY BINS', address: 'MW320', dataType: 'Word', value: bin.emptyBins, unit: '' },
  ];

  // HMI Styles
  const hmiContainerStyle = "min-h-full bg-[#BDBDBD] p-8 text-black font-sans font-bold flex flex-col items-center gap-6 overflow-y-auto";
  const boxStyle = "bg-[#808080] border-2 border-black flex flex-col p-4 shadow-sm";
  const titleStyle = "text-[#0000B3] text-center text-[1.4rem] font-black mb-6 uppercase";
  const rowStyle = "flex justify-between items-center mb-4 text-[13px] gap-3";
  const labelContainerStyle = "flex flex-col";
  const labelStyle = "text-black uppercase";
  const metaStyle = "text-[11px] text-black/80 font-mono";
  const valueContainerStyle = "flex gap-2 items-center shrink-0";
  const valueStyle = "text-[#00FF00] tracking-wider text-lg drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]";
  const unitStyle = "text-white text-sm drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]";

  const renderRows = (rows) =>
    rows.map((tag) => (
      <div key={`${tag.label}-${tag.address}`} className={rowStyle}>
        <div className={labelContainerStyle}>
          <span className={labelStyle}>{tag.label}</span>
          <span className={metaStyle}>
            {tag.address} · {tag.dataType} · 100ms
          </span>
        </div>
        <div className={valueContainerStyle}>
          <span className={valueStyle}>{formatVal(tag.value, tag.dataType)}</span>
          {tag.unit && <span className={unitStyle}>{tag.unit}</span>}
        </div>
      </div>
    ));

  return (
    <div className={hmiContainerStyle}>
      <div className="w-full max-w-[1300px] flex justify-between items-center mb-[-0.5rem]">
        <div className="text-xs font-mono uppercase bg-black/15 border border-black/40 px-3 py-1.5 rounded">
          KEPServerEX: CH1.D1 · 17 Tags · Scan Rate: 100ms · Scaling: None
        </div>
        <button
          onClick={() => toggleDryer(dryer.dryerId)}
          className={`px-4 py-2 font-bold uppercase border-2 border-black cursor-pointer ${isRunning ? 'bg-[#00FF00] text-black' : 'bg-[#FF0000] text-white'}`}
        >
          {dryer.status}
        </button>
      </div>

      {/* THREE COLUMNS MATCHING CH1.D1 TAGS */}
      <div className="flex flex-col lg:flex-row w-full max-w-[1300px] justify-between gap-4 mt-2">
        {/* UPPER TUNNEL */}
        <div className={`${boxStyle} flex-1`}>
          <h2 className={titleStyle}>UPPER TUNNEL</h2>
          {renderRows(upperTunnelTags)}
        </div>

        {/* LOWER TUNNEL */}
        <div className={`${boxStyle} flex-1`}>
          <h2 className={titleStyle}>LOWER TUNNEL</h2>
          {renderRows(lowerTunnelTags)}
        </div>

        {/* BIN STATUS */}
        <div className={`${boxStyle} flex-1`}>
          <h2 className={titleStyle}>BIN STATUS</h2>
          {renderRows(binTags)}
        </div>
      </div>
    </div>
  );
}
