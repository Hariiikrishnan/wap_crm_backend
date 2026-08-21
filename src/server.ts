import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from './app/app';
import logger from './utils/logger';
import { PrismaClient } from '@prisma/client';
import { initSocket } from './utils/socket';
import './queues/whatsapp.queue';

const PORT = process.env.PORT || 3000;
export const prisma = new PrismaClient();

const startServer = async () => {
  try {
    await prisma.$connect();
    logger.info('Database connected successfully');

    const server = http.createServer(app);
    initSocket(server);

    server.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
