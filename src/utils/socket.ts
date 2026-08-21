import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import logger from './logger';

let io: Server;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Configure properly in production
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);
    
    // Example: Organization room join so we only broadcast to correct organization
    socket.on('join-org', (orgId) => {
      socket.join(`org-${orgId}`);
      logger.info(`Socket ${socket.id} joined org-${orgId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io is not initialized!');
  }
  return io;
};
