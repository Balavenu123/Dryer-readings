import fs from 'fs';
import { getConfigPath } from '../config/paths.js';

const settingsPath = getConfigPath('settings.json');

// Default initial state matching KEPServerEX Channel/Devices: CH1.D1, CH1.D2, CH1.D3
function createInitialDryer(dryerId, name, channelName, moduleId, baseTemp = 145.0, basePress = 2.4) {
  return {
    dryerId,
    name,
    channelName,
    moduleId,
    status: "Running",
    timestamp: new Date().toISOString(),
    topTemp: baseTemp,
    bottomTemp: parseFloat((baseTemp - 3.0).toFixed(1)),
    topPressure: basePress,
    bottomPressure: parseFloat((basePress - 0.1).toFixed(2)),
    binStatus: {
      completedBins: null,
      downAirUnderProcess: 1,
      emptyBins: 4,
      intakeUnderProcess: null,
      totalBins: null,
      upAirUnderProcess: 1
    },
    tempRh: {
      boilerHeaderTemp: null,
      boilerHeaderTopStartTemp: null,
      bottomTunnelPressure: parseFloat((basePress - 0.1).toFixed(2)),
      bottomTunnelEndHumidity: 45.2,
      bottomTunnelEndTemp: parseFloat((baseTemp - 6.5).toFixed(1)),
      bottomTunnelMidHumidity: 50.1,
      bottomTunnelMidTemp: parseFloat((baseTemp - 3.0).toFixed(1)),
      bottomTunnelStartHumidity: 55.4,
      bottomTunnelStartTemp: parseFloat((baseTemp - 0.5).toFixed(1)),
      bottomTunnelAvgTemp: parseFloat((baseTemp - 3.3).toFixed(1)),
      topTunnelEndHumidity: 42.1,
      topTunnelEndTemp: parseFloat((baseTemp - 3.8).toFixed(1)),
      topTunnelMidHumidity: 48.6,
      topTunnelMidTemp: baseTemp,
      topTunnelPressure: basePress,
      topTunnelStartHumidity: 52.3,
      topTunnelStartTemp: parseFloat((baseTemp + 2.8).toFixed(1)),
      topTunnelAvgTemp: parseFloat((baseTemp - 0.3).toFixed(1))
    }
  };
}

let dryers = [
  createInitialDryer(1, "Aishwarya Dryer 3", "CH1.D1", "D1", 145.0, 2.4),
  createInitialDryer(2, "Eluru PSPL Dryer11", "CH1.D2", "D2", 146.5, 2.5),
  createInitialDryer(3, "Eluru PSPL Dryer12", "CH1.D3", "D3", 144.0, 2.3)
];

// Active alarm log
let alarms = [
  {
    id: "a1",
    severity: "CRITICAL",
    machine: "Aishwarya Dryer 3",
    sensor: "T_OUT_HI",
    description: "Bottom tunnel end temperature exceeds high limit",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    status: "Active"
  }
];

// Helper to read limits
function getLimits() {
  try {
    const raw = fs.readFileSync(settingsPath, 'utf8');
    const settings = JSON.parse(raw);
    return settings.limits;
  } catch (error) {
    return {
      temp: { critical: 160.0, warning: 150.0 },
      pressure: { critical: 3.5, warning: 3.0 }
    };
  }
}

// Generate next telemetry tick
export function updateTelemetry() {
  const limits = getLimits();
  
  dryers = dryers.map(dryer => {
    if (dryer.status !== "Running") {
      const ambientTemp = 24.0;
      const ambientPressure = 0.1;
      const ambientHumidity = 70.0;
      
      dryer.topTemp = parseFloat((dryer.topTemp + (ambientTemp - dryer.topTemp) * 0.1 + (Math.random() - 0.5) * 0.2).toFixed(1));
      dryer.bottomTemp = parseFloat((dryer.bottomTemp + (ambientTemp - dryer.bottomTemp) * 0.1 + (Math.random() - 0.5) * 0.2).toFixed(1));
      dryer.topPressure = parseFloat(Math.max(0, (dryer.topPressure + (ambientPressure - dryer.topPressure) * 0.1)).toFixed(2));
      dryer.bottomPressure = parseFloat(Math.max(0, (dryer.bottomPressure + (ambientPressure - dryer.bottomPressure) * 0.1)).toFixed(2));
      
      dryer.tempRh = {
        boilerHeaderTemp: parseFloat((dryer.tempRh.boilerHeaderTemp + (ambientTemp - dryer.tempRh.boilerHeaderTemp) * 0.1).toFixed(1)),
        boilerHeaderTopStartTemp: parseFloat((dryer.tempRh.boilerHeaderTopStartTemp + (ambientTemp - dryer.tempRh.boilerHeaderTopStartTemp) * 0.1).toFixed(1)),
        bottomTunnelPressure: dryer.bottomPressure,
        bottomTunnelEndHumidity: parseFloat((dryer.tempRh.bottomTunnelEndHumidity + (ambientHumidity - dryer.tempRh.bottomTunnelEndHumidity) * 0.1).toFixed(1)),
        bottomTunnelEndTemp: dryer.bottomTemp,
        bottomTunnelMidHumidity: ambientHumidity,
        bottomTunnelMidTemp: dryer.bottomTemp,
        bottomTunnelStartHumidity: ambientHumidity,
        bottomTunnelStartTemp: dryer.bottomTemp,
        topTunnelEndHumidity: ambientHumidity,
        topTunnelEndTemp: dryer.topTemp,
        topTunnelMidHumidity: ambientHumidity,
        topTunnelMidTemp: dryer.topTemp,
        topTunnelPressure: dryer.topPressure,
        topTunnelStartHumidity: ambientHumidity,
        topTunnelStartTemp: dryer.topTemp,
        bottomTunnelAvgTemp: dryer.bottomTemp,
        topTunnelAvgTemp: dryer.topTemp
      };
      
      dryer.timestamp = new Date().toISOString();
      return dryer;
    }
    
    // Running dryer: fluctuate around nominal operating values
    const baseTop = dryer.dryerId === 1 ? 145.0 : 148.0;
    const basePress = dryer.dryerId === 1 ? 2.4 : 2.5;
    
    const noise = (span) => (Math.random() - 0.5) * span;
    
    dryer.topTemp = parseFloat((baseTop + noise(1.2)).toFixed(1));
    dryer.bottomTemp = parseFloat((baseTop - 3.0 + noise(1.2)).toFixed(1));
    dryer.topPressure = parseFloat((basePress + noise(0.08)).toFixed(2));
    dryer.bottomPressure = parseFloat((basePress - 0.1 + noise(0.08)).toFixed(2));

    dryer.tempRh = {
      boilerHeaderTemp: parseFloat((baseTop + 7.5 + noise(1.0)).toFixed(1)),
      boilerHeaderTopStartTemp: parseFloat((baseTop + 3.2 + noise(1.0)).toFixed(1)),
      bottomTunnelPressure: dryer.bottomPressure,
      bottomTunnelEndHumidity: parseFloat((45.0 + noise(3.0)).toFixed(1)),
      bottomTunnelEndTemp: parseFloat((dryer.bottomTemp - 3.5 + noise(1.0)).toFixed(1)),
      bottomTunnelMidHumidity: parseFloat((50.0 + noise(3.0)).toFixed(1)),
      bottomTunnelMidTemp: dryer.bottomTemp,
      bottomTunnelStartHumidity: parseFloat((55.0 + noise(3.0)).toFixed(1)),
      bottomTunnelStartTemp: parseFloat((dryer.bottomTemp + 2.5 + noise(1.0)).toFixed(1)),
      topTunnelEndHumidity: parseFloat((42.0 + noise(3.0)).toFixed(1)),
      topTunnelEndTemp: parseFloat((dryer.topTemp - 3.8 + noise(1.0)).toFixed(1)),
      topTunnelMidHumidity: parseFloat((48.0 + noise(3.0)).toFixed(1)),
      topTunnelMidTemp: dryer.topTemp,
      topTunnelPressure: dryer.topPressure,
      topTunnelStartHumidity: parseFloat((52.0 + noise(3.0)).toFixed(1)),
      topTunnelStartTemp: parseFloat((dryer.topTemp + 2.8 + noise(1.0)).toFixed(1)),
      bottomTunnelAvgTemp: parseFloat((dryer.bottomTemp - 0.3 + noise(0.6)).toFixed(1)),
      topTunnelAvgTemp: parseFloat((dryer.topTemp - 0.3 + noise(0.6)).toFixed(1))
    };

    // Check and trigger simulated alarms based on configured limits
    checkLimitsAndRaiseAlarms(dryer, limits);
    
    dryer.timestamp = new Date().toISOString();
    return dryer;
  });
  
  return dryers;
}

function checkLimitsAndRaiseAlarms(dryer, limits) {
  const sensors = [
    { name: "Top Mid Temp", val: dryer.topTemp, limitKey: "temp", tag: "T_IN_HI", desc: "Top Tunnel Mid temperature high" },
    { name: "Bottom Mid Temp", val: dryer.bottomTemp, limitKey: "temp", tag: "T_OUT_HI", desc: "Bottom Tunnel Mid temperature high" },
    { name: "Top Press", val: dryer.topPressure, limitKey: "pressure", tag: "P_IN_HI", desc: "Top Tunnel pressure high" },
    { name: "Bottom Press", val: dryer.bottomPressure, limitKey: "pressure", tag: "P_OUT_HI", desc: "Bottom Tunnel pressure high" }
  ];
  
  sensors.forEach(s => {
    const limit = limits[s.limitKey];
    if (s.val >= limit.critical) {
      const existing = alarms.find(a => a.machine === dryer.name && a.sensor === s.tag && a.status === "Active" && a.severity === "CRITICAL");
      if (!existing) {
        alarms.unshift({
          id: Math.random().toString(36).substring(2, 9),
          severity: "CRITICAL",
          machine: dryer.name,
          sensor: s.tag,
          description: `${s.desc} is ${s.val} (Limit: ${limit.critical})`,
          timestamp: new Date().toISOString(),
          status: "Active"
        });
      }
    } else if (s.val >= limit.warning) {
      const existing = alarms.find(a => a.machine === dryer.name && a.sensor === s.tag && a.status === "Active");
      if (!existing) {
        alarms.unshift({
          id: Math.random().toString(36).substring(2, 9),
          severity: "WARNING",
          machine: dryer.name,
          sensor: s.tag,
          description: `${s.desc} is ${s.val} (Limit: ${limit.warning})`,
          timestamp: new Date().toISOString(),
          status: "Active"
        });
      }
    }
  });
}

export function getTelemetry() {
  return dryers;
}

export function getAlarms() {
  return alarms;
}

export function acknowledgeAlarm(alarmId) {
  alarms = alarms.map(a => {
    if (a.id === alarmId) {
      return { ...a, status: "Acknowledged" };
    }
    return a;
  });
  return alarms;
}

export function acknowledgeAllAlarms() {
  alarms = alarms.map(a => ({ ...a, status: "Acknowledged" }));
  return alarms;
}

export function toggleDryerStatus(dryerId) {
  dryers = dryers.map(d => {
    if (d.dryerId === dryerId) {
      const newStatus = d.status === "Running" ? "Stopped" : "Running";
      const isRun = newStatus === "Running";
      return {
        ...d,
        status: newStatus,
        topTemp: isRun ? 145.0 : 24.0,
        bottomTemp: isRun ? 142.0 : 23.0,
        topPressure: isRun ? 2.4 : 0.1,
        bottomPressure: isRun ? 2.3 : 0.1,
        binStatus: {
          downAirUnderProcess: isRun ? 1 : 0,
          emptyBins: isRun ? 4 : 16,
          upAirUnderProcess: isRun ? 1 : 0
        },
        tempRh: {
          bottomTunnelPressure: isRun ? 2.3 : 0.1,
          bottomTunnelEndHumidity: isRun ? 45.2 : 70.0,
          bottomTunnelEndTemp: isRun ? 138.5 : 22.8,
          bottomTunnelMidHumidity: isRun ? 50.1 : 71.2,
          bottomTunnelMidTemp: isRun ? 142.0 : 23.0,
          bottomTunnelStartHumidity: isRun ? 55.4 : 72.0,
          bottomTunnelStartTemp: isRun ? 144.5 : 23.5,
          topTunnelEndHumidity: isRun ? 42.1 : 69.5,
          topTunnelEndTemp: isRun ? 141.2 : 23.8,
          topTunnelMidHumidity: isRun ? 48.6 : 70.5,
          topTunnelMidTemp: isRun ? 145.0 : 24.0,
          topTunnelPressure: isRun ? 2.4 : 0.1,
          topTunnelStartHumidity: isRun ? 52.3 : 71.0,
          topTunnelStartTemp: isRun ? 147.8 : 24.5,
          bottomTunnelAvgTemp: isRun ? 141.7 : 23.1,
          topTunnelAvgTemp: isRun ? 144.7 : 24.1
        }
      };
    }
    return d;
  });
  return dryers;
}
