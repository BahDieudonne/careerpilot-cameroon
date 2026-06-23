let io;

const setupSocketIO = (socketIO) => {
  io = socketIO;

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join user's room for private notifications
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`📬 User ${userId} joined room`);
    });

    // Join employer room
    socket.on('join_employer', (companyId) => {
      socket.join(`company_${companyId}`);
    });

    // Typing indicators for messaging
    socket.on('typing', ({ room, userId }) => {
      socket.to(room).emit('user_typing', { userId });
    });

    socket.on('stop_typing', ({ room, userId }) => {
      socket.to(room).emit('user_stopped_typing', { userId });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => io;

const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(`user_${userId}`).emit(event, data);
  }
};

const emitToCompany = (companyId, event, data) => {
  if (io) {
    io.to(`company_${companyId}`).emit(event, data);
  }
};

module.exports = { setupSocketIO, getIO, emitToUser, emitToCompany };
