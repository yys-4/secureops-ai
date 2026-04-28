const { Server } = require('socket.io');
const logger = require('../config/logger');

let ioInstance = null;
let connectedClients = 0;

const initSocket = (server) => {
  ioInstance = new Server(server, {
    cors: {
      origin: process.env.NODE_ENV === 'production'
        ? (process.env.ALLOWED_ORIGINS || '').split(',')
        : '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    connectedClients++;
    logger.info(`🔌 Client connected [${socket.id}] — Total: ${connectedClients}`);

    socket.emit('connection_established', { type: 'CONNECTED', connectedClients });

    socket.on('disconnect', () => {
      connectedClients--;
      logger.info(`🔌 Client disconnected [${socket.id}] — Total: ${connectedClients}`);
    });
  });

  return ioInstance;
};

const getIo = () => {
  if (!ioInstance) {
    throw new Error('Socket.io is not initialized');
  }
  return ioInstance;
};

const emitNewEvent = (eventData) => {
  if (ioInstance) {
    ioInstance.emit('new_scada_event', eventData);
  }
};

const emitAlert = (alertData) => {
  if (ioInstance) {
    ioInstance.emit('system_alert', alertData);
  }
};

const emitStats = (statsData) => {
  if (ioInstance) {
    ioInstance.emit('stats_update', statsData);
  }
};

module.exports = {
  initSocket,
  getIo,
  emitNewEvent,
  emitAlert,
  emitStats,
};
