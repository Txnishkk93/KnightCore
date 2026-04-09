import { Chess } from 'chess.js';

/**
 * ChessGame class wraps chess.js to provide game logic
 * Handles move validation, board state, and game rules
 */
export class ChessGame {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = new Chess(fen);
  }

  /**
   * Get the current FEN string
   */
  getFen(): string {
    return this.chess.fen();
  }

  /**
   * Get the current board state
   */
  getBoard() {
    return this.chess.board();
  }

  /**
   * Get all legal moves from current position
   */
  getMoves(options?: { square?: string; verbose?: boolean }) {
    return this.chess.moves(options as any) as any[];
  }

  /**
   * Get all legal moves with detailed move information
   */
  getMovesDetailed() {
    return this.chess.moves({ verbose: true } as any) as any[];
  }

  /**
   * Make a move in SAN format (e.g., "e4", "Nf3")
   */
  makeMove(move: string | { from: string; to: string; promotion?: string }): boolean {
    try {
      const normalizedMove =
        typeof move === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(move)
          ? {
              from: move.slice(0, 2),
              to: move.slice(2, 4),
              promotion: move.length === 5 ? move[4].toLowerCase() : undefined,
            }
          : move;

      const result = this.chess.move(normalizedMove as any);
      return result !== null;
    } catch (error) {
      return false;
    }
  }

  /**
   * Validate if a move is legal
   */
  isValidMove(move: string | { from: string; to: string; promotion?: string }): boolean {
    const moves = this.getMovesDetailed() as any[];
    if (typeof move === 'string') {
      return moves.some(
        (m) =>
          m.san === move ||
          `${m.from}${m.to}`.toLowerCase() === move.toLowerCase() ||
          `${m.from}${m.to}${m.promotion || ''}`.toLowerCase() === move.toLowerCase(),
      );
    } else {
      return moves.some((m) => m.from === move.from && m.to === move.to);
    }
  }

  /**
   * Get the last move in SAN notation
   */
  getLastMove() {
    const moves = this.chess.moves({ verbose: true });
    return moves.length > 0 ? moves[moves.length - 1] : null;
  }

  /**
   * Check if the current position is check
   */
  isCheck(): boolean {
    return this.chess.isCheck();
  }

  /**
   * Check if the current position is checkmate
   */
  isCheckmate(): boolean {
    return this.chess.isCheckmate();
  }

  /**
   * Check if the game is a stalemate
   */
  isStalemate(): boolean {
    return this.chess.isStalemate();
  }

  /**
   * Check if the game is over
   */
  isGameOver(): boolean {
    return this.chess.isGameOver();
  }

  /**
   * Get the current turn ('w' for white, 'b' for black)
   */
  getTurn(): 'w' | 'b' {
    return this.chess.turn();
  }

  /**
   * Get the game status
   */
  getStatus(): {
    isCheckmate: boolean;
    isStalemate: boolean;
    isCheck: boolean;
    isGameOver: boolean;
  } {
    return {
      isCheckmate: this.isCheckmate(),
      isStalemate: this.isStalemate(),
      isCheck: this.isCheck(),
      isGameOver: this.isGameOver(),
    };
  }

  /**
   * Get PGN (Portable Game Notation)
   */
  getPgn(): string {
    return this.chess.pgn();
  }

  /**
   * Undo the last move
   */
  undoLastMove() {
    return this.chess.undo();
  }

  /**
   * Reset the game to starting position
   */
  reset() {
    this.chess.reset();
  }

  /**
   * Load a FEN position
   */
  loadFen(fen: string): boolean {
    try {
      this.chess.load(fen);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Load a PGN
   */
  loadPgn(pgn: string): boolean {
    try {
      this.chess.loadPgn(pgn);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get material count for both sides
   */
  getMaterialCount() {
    const board = this.getBoard();
    const material = { white: 0, black: 0 };
    const values: { [key: string]: number } = {
      p: 1,
      n: 3,
      b: 3,
      r: 5,
      q: 9,
      k: 0,
    };

    board.forEach((row) => {
      row.forEach((square) => {
        if (square) {
          const value = values[square.type] || 0;
          if (square.color === 'w') {
            material.white += value;
          } else {
            material.black += value;
          }
        }
      });
    });

    return material;
  }

  /**
   * Export as JSON for storage
   */
  export() {
    return {
      fen: this.getFen(),
      pgn: this.getPgn(),
      turn: this.getTurn(),
      status: this.getStatus(),
    };
  }
}

/**
 * Create a new chess game
 */
export function createChessGame(fen?: string): ChessGame {
  return new ChessGame(fen);
}

/**
 * Validate a move in a given position
 */
export function validateMove(fen: string, move: string): boolean {
  const game = new ChessGame(fen);
  return game.isValidMove(move);
}

/**
 * Calculate legal moves for a position
 */
export function getLegalMoves(fen: string) {
  const game = new ChessGame(fen);
  return game.getMovesDetailed();
}
