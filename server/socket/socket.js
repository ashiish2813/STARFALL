const { Server } = require('socket.io');

let ioInstance = null;

function initSocket(httpServer, allowedOrigins) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  const emitWatchersCount = () => {
    if (!ioInstance) return;
    ioInstance.emit('sky:watchers', {
      count: ioInstance.engine.clientsCount,
    });
  };

  ioInstance.on('connection', (socket) => {
    emitWatchersCount();

    socket.on('disconnect', () => {
      emitWatchersCount();
    });
  });

  return ioInstance;
}

function getIO() {
  return ioInstance;
}

module.exports = {
  initSocket,
  getIO,
};
