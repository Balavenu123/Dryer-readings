// ─────────────────────────────────────────────────────────────────────────────
// PSPL Eluru Dryer - Site Bridge Script
// Runs on the SITE PC. Reads live data from KEPServer via OPC UA every 5s
// and pushes it to the Railway cloud server.
//
// Setup:
//   1. Edit the CONFIG section below
//   2. Run: npm install
//   3. Run: node site-bridge.js  (or double-click start-bridge.bat)
// ─────────────────────────────────────────────────────────────────────────────

import { OPCUAClient, AttributeIds } from 'node-opcua';

// ── CONFIG ────────────────────────────────────────────────────────────────────
const CONFIG = {
  // Your Railway app URL (no trailing slash)
  RAILWAY_URL: 'https://dryer-readings-production.up.railway.app',

  // Must match the BRIDGE_SECRET env var set on Railway
  BRIDGE_SECRET: 'dryer-bridge-secret-2024',

  // KEPServer OPC UA endpoint (set to the remote KEPServer PC's IP & port, e.g. opc.tcp://192.168.1.105:49320)
  OPC_ENDPOINT: process.env.OPC_ENDPOINT || 'opc.tcp://192.168.1.105:49320',

  // How often to push data (milliseconds)
  PUSH_INTERVAL_MS: 5000,
};
// ─────────────────────────────────────────────────────────────────────────────

const channelsMap = {
  1: 'CH1.D1',
};

const tagDefinitions = {
  binStatus: {
    downAirUnderProcess: 'DOWN AIR BINS',
    emptyBins:           'EMPTY BINS',
    upAirUnderProcess:   'UP AIR BINS',
  },
  tempRh: {
    bottomTunnelPressure:      'LOWER TUNNEL PRESSURE (mmWc)',
    bottomTunnelEndHumidity:   'LOWER TUNNEL END RH (%)',
    bottomTunnelEndTemp:       'LOWER TUNNEL  END TEMP(°C)',
    bottomTunnelMidHumidity:   'LOWER TUNNEL MID RH(%)',
    bottomTunnelMidTemp:       'LOWER TUNNEL  MID TEMP (°C)',
    bottomTunnelStartHumidity: 'LOWER TUNNEL START RH(%)',
    bottomTunnelStartTemp:     'LOWER TUNNEL START TEMP (°C)',
    topTunnelEndHumidity:      'UPPER TUNNEL END RH(%)',
    topTunnelEndTemp:          'UPPER TUNNEL  END TEMP (°C)',
    topTunnelMidHumidity:      'UPPER TUNNEL MID RH(%)',
    topTunnelMidTemp:          'UPPER TUNNEL MID TEMP (°C)',
    topTunnelPressure:         'UPPER TUNNEL PRESSURE (mmWc)',
    topTunnelStartHumidity:    'UPPER TUNNEL START  RH (%)',
    topTunnelStartTemp:        'UPPER TUNNEL TEMP (°C)',
  },
};

let client = null;
let session = null;
let resolvedNodeIds = {};

function normalizeTagName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().toUpperCase();
}

async function resolveChannelTags(activeSession, channelName) {
  const map = {};
  const normalizedToNodeId = new Map();

  try {
    const browseResult = await activeSession.browse(`ns=2;s=${channelName}`);
    if (browseResult.references) {
      for (const ref of browseResult.references) {
        const displayName = ref.displayName?.text || ref.browseName?.name || '';
        const norm = normalizeTagName(displayName);
        if (norm) normalizedToNodeId.set(norm, ref.nodeId.toString());
      }
      console.log(`[Bridge] Browsed ${normalizedToNodeId.size} tags under ${channelName}`);
    }
  } catch (err) {
    console.warn(`[Bridge] Browse failed for ${channelName}, using direct NodeIds: ${err.message}`);
  }

  for (const [groupKey, tags] of Object.entries(tagDefinitions)) {
    map[groupKey] = {};
    for (const [fieldKey, tagPath] of Object.entries(tags)) {
      const normTarget = normalizeTagName(tagPath);
      map[groupKey][fieldKey] =
        normalizedToNodeId.get(normTarget) || `ns=2;s=${channelName}.${tagPath}`;
    }
  }

  return map;
}

async function connect() {
  console.log(`[Bridge] Connecting to KEPServer: ${CONFIG.OPC_ENDPOINT}`);
  client = OPCUAClient.create({
    endpointMustExist: false,
    connectionStrategy: { maxRetry: 3, initialDelay: 1000, maxDelay: 5000 },
  });
  await client.connect(CONFIG.OPC_ENDPOINT);
  session = await client.createSession();
  resolvedNodeIds = {};
  for (const [dryerIdStr, channelName] of Object.entries(channelsMap)) {
    resolvedNodeIds[dryerIdStr] = await resolveChannelTags(session, channelName);
  }
  console.log('[Bridge] Connected to KEPServer ✓');
}

async function readAllTags() {
  const dryers = [];

  for (const [dryerIdStr, channelName] of Object.entries(channelsMap)) {
    const dryerId = parseInt(dryerIdStr);
    const dryer = { dryerId, binStatus: {}, tempRh: {} };
    const channelTags = resolvedNodeIds[dryerIdStr] || {};

    for (const [groupKey, tags] of Object.entries(tagDefinitions)) {
      for (const [fieldKey, tagPath] of Object.entries(tags)) {
        const nodeId = channelTags[groupKey]?.[fieldKey] || `ns=2;s=${channelName}.${tagPath}`;
        try {
          const result = await session.read({ nodeId, attributeId: AttributeIds.Value });
          if (
            result.statusCode.toString().includes('Good') &&
            result.value &&
            result.value.value !== undefined
          ) {
            const val = result.value.value;
            dryer[groupKey][fieldKey] =
              typeof val === 'number'
                ? groupKey === 'binStatus'
                  ? Math.round(val)
                  : parseFloat(val.toFixed(2))
                : val;

            // Top-level summary fields for dashboard cards
            if (fieldKey === 'topTunnelMidTemp')      dryer.topTemp      = parseFloat(val.toFixed(1));
            if (fieldKey === 'bottomTunnelMidTemp')    dryer.bottomTemp   = parseFloat(val.toFixed(1));
            if (fieldKey === 'topTunnelPressure')      dryer.topPressure  = parseFloat(val.toFixed(2));
            if (fieldKey === 'bottomTunnelPressure')   dryer.bottomPressure = parseFloat(val.toFixed(2));
          }
        } catch (err) {
          // Skip individual tag errors silently
        }
      }
    }

    dryer.status = (dryer.topTemp && dryer.topTemp > 40) ? 'Running' : 'Stopped';
    dryers.push(dryer);
  }

  return dryers;
}

async function pushToRailway(dryers) {
  const url = `${CONFIG.RAILWAY_URL}/api/bridge/push`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-bridge-secret': CONFIG.BRIDGE_SECRET,
    },
    body: JSON.stringify({ dryers }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Railway responded ${response.status}: ${text}`);
  }

  const json = await response.json();
  return json;
}

async function runLoop() {
  while (true) {
    try {
      if (!session) await connect();

      const dryers = await readAllTags();
      const result = await pushToRailway(dryers);
      console.log(`[Bridge] ${new Date().toLocaleTimeString()} — Pushed ${result.updated} dryers to Railway ✓`);
    } catch (err) {
      console.error(`[Bridge] Error: ${err.message}`);
      // On connection error, reset and retry
      try {
        if (session) { await session.close(); session = null; }
        if (client)  { await client.disconnect(); client = null; }
      } catch (_) {}
      console.log('[Bridge] Reconnecting in 10 seconds...');
      await new Promise(r => setTimeout(r, 10000));
      continue;
    }

    await new Promise(r => setTimeout(r, CONFIG.PUSH_INTERVAL_MS));
  }
}

console.log('═══════════════════════════════════════════════════════');
console.log('  PSPL Eluru Dryer — Site Bridge Script');
console.log('  KEPServer → Railway Cloud');
console.log('═══════════════════════════════════════════════════════');
console.log(`  OPC Endpoint : ${CONFIG.OPC_ENDPOINT}`);
console.log(`  Railway URL  : ${CONFIG.RAILWAY_URL}`);
console.log(`  Push Interval: ${CONFIG.PUSH_INTERVAL_MS / 1000}s`);
console.log('═══════════════════════════════════════════════════════\n');

runLoop().catch(console.error);
