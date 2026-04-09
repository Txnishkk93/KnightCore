import { useEffect, useCallback, useRef } from 'react';
import { useAuth } from './useAuth';
import {
  initializeSocket,
  getSocket,
  disconnectSocket,
  socketEvents,
  socketListeners,
} from '@/lib/socket';
import { useGameStore } from '@/store/gameStore';

export function useGameSocket(gameId: string | null) {
  const { session } = useAuth();
  const socketRef = useRef<any>(null);
  const gameStore = useGameStore();

  useEffect(() => {
    if (!gameId || !session?.user?.id) return;

    // Initialize socket connection
    const socket = initializeSocket();
    socketRef.current = socket;

    // Join game room
    socketEvents.gameJoin(gameId, session.user.id);

    // Set up event listeners
    socketListeners.onGameMove((data) => {
      if (data.gameId === gameId) {
        gameStore.updateBoard(data.fen);
      }
    });

    socketListeners.onGameCheckmate((data) => {
      if (data.gameId === gameId) {
        console.log('Checkmate! Winner:', data.winner);
      }
    });

    socketListeners.onGameTimer((data) => {
      if (data.gameId === gameId) {
        gameStore.updateTimer(data.color, data.timeRemaining);
      }
    });

    socketListeners.onChatMessage((data) => {
      if (data.gameId === gameId) {
        gameStore.addMessage({
          id: Date.now().toString(),
          content: data.message,
          createdAt: data.timestamp,
          user: { id: data.userId, username: '' },
        });
      }
    });

    socketListeners.onSpectatorJoin((data) => {
      if (data.gameId === gameId) {
        console.log(`Spectators: ${data.count}`);
      }
    });

    socketListeners.onGameStart((data) => {
      if (data.gameId === gameId) {
        console.log('Game started!');
      }
    });

    socketListeners.onGameEnd((data) => {
      if (data.gameId === gameId) {
        console.log('Game ended:', data.result);
      }
    });

    // Cleanup
    return () => {
      socketEvents.gameLeave(gameId, session.user.id);
      socketListeners.offGameMove();
      socketListeners.offGameCheckmate();
      socketListeners.offGameTimer();
      socketListeners.offChatMessage();
      socketListeners.offSpectatorJoin();
      socketListeners.offGameStart();
      socketListeners.offGameEnd();
    };
  }, [gameId, session?.user?.id, gameStore]);

  const emitMove = useCallback((move: string) => {
    if (gameId) {
      socketEvents.makeMove(gameId, move);
    }
  }, [gameId]);

  const emitMessage = useCallback((message: string) => {
    if (gameId) {
      socketEvents.sendMessage(gameId, message);
    }
  }, [gameId]);

  const emitTimer = useCallback((color: 'w' | 'b', timeRemaining: number) => {
    if (gameId) {
      socketEvents.updateTimer(gameId, color, timeRemaining);
    }
  }, [gameId]);

  const joinAsSpectator = useCallback(() => {
    if (gameId) {
      socketEvents.spectatorJoin(gameId);
    }
  }, [gameId]);

  const leaveAsSpectator = useCallback(() => {
    if (gameId) {
      socketEvents.spectatorLeave(gameId);
    }
  }, [gameId]);

  return {
    socket: socketRef.current,
    emitMove,
    emitMessage,
    emitTimer,
    joinAsSpectator,
    leaveAsSpectator,
  };
}
