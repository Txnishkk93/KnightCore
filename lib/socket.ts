import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function initializeSocket(): Socket {
  if (socket) {
    return socket;
  }

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

  socket = io(socketUrl, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected to server');
  });

  socket.on('disconnect', () => {
    console.log('[Socket] Disconnected from server');
  });

  socket.on('connect_error', (error) => {
    console.error('[Socket] Connection error:', error);
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

// Event emitters
export const socketEvents = {
  // Game events
  gameJoin: (gameId: string, userId: string) => {
    socket?.emit('game:join', { gameId, userId });
  },

  gameLeave: (gameId: string, userId: string) => {
    socket?.emit('game:leave', { gameId, userId });
  },

  makeMove: (gameId: string, move: string) => {
    socket?.emit('game:move', { gameId, move });
  },

  updateTimer: (gameId: string, color: 'w' | 'b', timeRemaining: number) => {
    socket?.emit('game:timer', { gameId, color, timeRemaining });
  },

  sendMessage: (gameId: string, message: string) => {
    socket?.emit('chat:message', { gameId, message });
  },

  spectatorJoin: (gameId: string) => {
    socket?.emit('spectator:join', { gameId });
  },

  spectatorLeave: (gameId: string) => {
    socket?.emit('spectator:leave', { gameId });
  },
};

// Event listeners
export const socketListeners = {
  onGameMove: (callback: (data: { gameId: string; move: string; fen: string }) => void) => {
    socket?.on('game:move', callback);
  },

  onGameCheck: (callback: (data: { gameId: string; isCheck: boolean }) => void) => {
    socket?.on('game:check', callback);
  },

  onGameCheckmate: (callback: (data: { gameId: string; winner: string }) => void) => {
    socket?.on('game:checkmate', callback);
  },

  onGameTimer: (callback: (data: { gameId: string; color: 'w' | 'b'; timeRemaining: number }) => void) => {
    socket?.on('game:timer', callback);
  },

  onChatMessage: (callback: (data: { gameId: string; userId: string; message: string; timestamp: string }) => void) => {
    socket?.on('chat:message', callback);
  },

  onSpectatorJoin: (callback: (data: { gameId: string; count: number }) => void) => {
    socket?.on('spectator:join', callback);
  },

  onPlayerJoin: (callback: (data: { gameId: string; userId: string; color: string }) => void) => {
    socket?.on('player:join', callback);
  },

  onGameStart: (callback: (data: { gameId: string; playerBlackId: string }) => void) => {
    socket?.on('game:start', callback);
  },

  onGameEnd: (callback: (data: { gameId: string; result: string; winner?: string }) => void) => {
    socket?.on('game:end', callback);
  },

  offGameMove: () => {
    socket?.off('game:move');
  },

  offGameCheck: () => {
    socket?.off('game:check');
  },

  offGameCheckmate: () => {
    socket?.off('game:checkmate');
  },

  offGameTimer: () => {
    socket?.off('game:timer');
  },

  offChatMessage: () => {
    socket?.off('chat:message');
  },

  offSpectatorJoin: () => {
    socket?.off('spectator:join');
  },

  offPlayerJoin: () => {
    socket?.off('player:join');
  },

  offGameStart: () => {
    socket?.off('game:start');
  },

  offGameEnd: () => {
    socket?.off('game:end');
  },
};
