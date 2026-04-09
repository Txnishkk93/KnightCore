import { create } from 'zustand';

export interface GameState {
  gameId: string | null;
  playerWhite: any;
  playerBlack: any;
  boardFen: string;
  moveHistory: any[];
  currentTurn: 'w' | 'b';
  gameStatus: string;
  gameResult: string;
  whiteTimeRemaining: number | null;
  blackTimeRemaining: number | null;
  spectators: any[];
  messages: any[];

  // Actions
  setGame: (gameData: any) => void;
  updateBoard: (fen: string) => void;
  addMove: (move: any) => void;
  addMessage: (message: any) => void;
  addSpectator: (spectator: any) => void;
  updateTimer: (color: 'w' | 'b', timeRemaining: number) => void;
  resetGame: () => void;
}

const initialState = {
  gameId: null,
  playerWhite: null,
  playerBlack: null,
  boardFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  moveHistory: [],
  currentTurn: 'w' as const,
  gameStatus: 'WAITING_FOR_PLAYER',
  gameResult: 'IN_PROGRESS',
  whiteTimeRemaining: null,
  blackTimeRemaining: null,
  spectators: [],
  messages: [],
};

export const useGameStore = create<GameState>((set) => ({
  ...initialState,

  setGame: (gameData) =>
    set({
      gameId: gameData.id,
      playerWhite: gameData.playerWhite,
      playerBlack: gameData.playerBlack,
      boardFen: gameData.boardFen,
      moveHistory: gameData.moveHistory || [],
      gameStatus: gameData.status,
      gameResult: gameData.result,
      whiteTimeRemaining: gameData.whiteTimeRemaining,
      blackTimeRemaining: gameData.blackTimeRemaining,
      spectators: gameData.spectators || [],
    }),

  updateBoard: (fen) =>
    set({
      boardFen: fen,
      currentTurn: fen.includes(' w ') ? 'w' : 'b',
    }),

  addMove: (move) =>
    set((state) => ({
      moveHistory: [...state.moveHistory, move],
    })),

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  addSpectator: (spectator) =>
    set((state) => ({
      spectators: [...state.spectators, spectator],
    })),

  updateTimer: (color, timeRemaining) =>
    set((state) => ({
      ...(color === 'w' && { whiteTimeRemaining: timeRemaining }),
      ...(color === 'b' && { blackTimeRemaining: timeRemaining }),
    })),

  resetGame: () => set(initialState),
}));
