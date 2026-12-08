import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../config/env';
import { isTransactionSupported } from '../config/db';
import { Order } from '../models';

let io: SocketIOServer | null = null;

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: [env.frontendUrl, 'http://localhost:3000'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join:user', (userId: string) => {
      if (userId) socket.join(`user:${userId}`);
    });
    socket.on('join:order', (orderId: string) => {
      if (orderId) socket.join(`order:${orderId}`);
    });
    socket.on('join:restaurant', (restaurantId: string) => {
      if (restaurantId) socket.join(`restaurant:${restaurantId}`);
    });
  });

  // Enable MongoDB Change Streams automatically on Atlas/ReplicaSet topologies
  if (isTransactionSupported()) {
    try {
      const changeStream = Order.watch([], { fullDocument: 'updateLookup' });
      changeStream.on('change', (change) => {
        if (change.fullDocument) {
          const doc = change.fullDocument;
          emitOrderEvent(String(doc._id), String(doc.user), String(doc.restaurant), 'order:change_stream', {
            orderId: doc._id,
            orderNumber: doc.orderNumber,
            status: doc.status,
            statusTimeline: doc.statusTimeline,
          });
        }
      });
      changeStream.on('error', (err) => {
        console.warn('[ChangeStream] Stopped:', err.message);
      });
    } catch {
      // Fallback to direct Socket.IO emits
    }
  }

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}

export function emitOrderEvent(
  orderId: string,
  userId: string,
  restaurantId: string,
  event: string,
  payload: Record<string, unknown>
) {
  if (!io) return;
  io.to(`order:${orderId}`).emit(event, payload);
  io.to(`user:${userId}`).emit(event, payload);
  io.to(`restaurant:${restaurantId}`).emit(event, payload);
}

export function emitUserNotification(userId: string, payload: Record<string, unknown>) {
  if (!io) return;
  io.to(`user:${userId}`).emit('notification:new', payload);
}
