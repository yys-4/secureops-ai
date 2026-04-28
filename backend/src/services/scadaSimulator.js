const cron = require('node-cron');
const { v4: uuidv4 } = require('uuid');
const logger = require('../config/logger');
const { broadcastEvent } = require('../socket/socketManager');

// SCADA/PLC device registry (simulated)
const SIMULATED_DEVICES = [
  { id: 'PLC-001', name: 'Reactor Control PLC', protocol: 'Modbus', ip: '192.168.10.10' },
  { id: 'PLC-002', name: 'Valve Controller', protocol: 'DNP3', ip: '192.168.10.11' },
  { id: 'RTU-001', name: 'Remote Terminal Unit A', protocol: 'IEC-104', ip: '192.168.10.20' },
  { id: 'HMI-001', name: 'Operator HMI Station', protocol: 'OPC-UA', ip: '192.168.10.30' },
  { id: 'HIST-001', name: 'Process Historian', protocol: 'OPC-DA', ip: '192.168.10.40' },
];

const THREAT_TYPES = [
  { type: 'UNAUTHORIZED_COMMAND', severity: 'CRITICAL', description: 'Unauthorized write command to PLC register' },
  { type: 'PORT_SCAN', severity: 'HIGH', description: 'TCP port scan detected on OT network segment' },
  { type: 'ABNORMAL_POLLING', severity: 'MEDIUM', description: 'Abnormal polling frequency on Modbus device' },
  { type: 'AUTH_FAILURE', severity: 'HIGH', description: 'Multiple authentication failures on HMI station' },
  { type: 'FIRMWARE_CHANGE', severity: 'CRITICAL', description: 'Unexpected firmware change attempt on PLC' },
  { type: 'PROTOCOL_ANOMALY', severity: 'MEDIUM', description: 'Malformed DNP3 packet detected' },
  { type: 'LATERAL_MOVEMENT', severity: 'HIGH', description: 'East-west traffic anomaly between OT segments' },
  { type: 'DATA_EXFILTRATION', severity: 'CRITICAL', description: 'Large data transfer to external IP detected' },
  { type: 'ICMP_FLOOD', severity: 'LOW', description: 'ICMP flood from unknown source' },
  { type: 'CONFIG_CHANGE', severity: 'LOW', description: 'Configuration parameter modified on historian' },
];

/**
 * Generate a single simulated security event.
 */
const generateEvent = () => {
  const device = SIMULATED_DEVICES[Math.floor(Math.random() * SIMULATED_DEVICES.length)];
  const threat = THREAT_TYPES[Math.floor(Math.random() * THREAT_TYPES.length)];

  const srcOctets = [10, 172, 192][Math.floor(Math.random() * 3)];
  const sourceIp = `${srcOctets}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

  return {
    id: uuidv4(),
    source_ip: sourceIp,
    destination_ip: device.ip,
    event_type: threat.type,
    severity: threat.severity,
    description: threat.description,
    device_id: device.id,
    device_name: device.name,
    protocol: device.protocol,
    status: 'open',
    raw_payload: {
      packet_size: Math.floor(Math.random() * 1500) + 64,
      port: Math.floor(Math.random() * 65535),
      flags: Math.random() > 0.5 ? 'SYN' : 'ACK',
    },
    created_at: new Date().toISOString(),
  };
};

let simulatorTask = null;

/**
 * Start the SCADA event simulator.
 * Emits a random event every 10 seconds.
 */
const startSimulator = () => {
  if (simulatorTask) {
    logger.warn('SCADA simulator already running');
    return;
  }

  logger.info('🏭 SCADA simulator started — emitting events every 10s');

  simulatorTask = cron.schedule('*/10 * * * * *', () => {
    const event = generateEvent();
    logger.debug(`[SIMULATOR] ${event.severity} — ${event.event_type} from ${event.source_ip}`);

    try {
      broadcastEvent(event);
    } catch (_) {
      // Socket may not be initialized yet — that's fine
    }
  });
};

/**
 * Stop the simulator.
 */
const stopSimulator = () => {
  if (simulatorTask) {
    simulatorTask.stop();
    simulatorTask = null;
    logger.info('SCADA simulator stopped');
  }
};

module.exports = { startSimulator, stopSimulator, generateEvent };
