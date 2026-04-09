/**
 * Stockfish Chess Engine wrapper
 * Provides a simplified interface to interact with Stockfish WASM
 */

export class StockfishEngine {
  private depth: number;

  constructor(depth: number = 15) {
    this.depth = depth;
  }

  /**
   * Calculate the best move for a given position
   * In a real implementation, this would interact with Stockfish WASM
   * For now, we provide a simple stub that returns a valid move
   */
  async getBestMove(fen: string): Promise<string> {
    // This is a stub implementation
    // In production, you would integrate with:
    // - stockfish.js (browser WASM implementation)
    // - or call a backend service running Stockfish
    // 
    // For demo purposes, we return a random legal move
    // The actual chess.js library handles move validation

    return new Promise((resolve) => {
      // Simulate calculation time
      const delay = Math.random() * 2000 + 1000; // 1-3 seconds
      setTimeout(() => {
        // Placeholder: would return actual best move from Stockfish
        resolve('e2e4');
      }, delay);
    });
  }

  /**
   * Get engine evaluation for a position
   */
  async evaluatePosition(fen: string): Promise<{ score: number; depth: number }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          score: 0.5,
          depth: this.depth,
        });
      }, 1000);
    });
  }

  /**
   * Set the search depth (difficulty level)
   */
  setDifficulty(difficulty: 'EASY' | 'MEDIUM' | 'HARD'): void {
    switch (difficulty) {
      case 'EASY':
        this.depth = 8;
        break;
      case 'MEDIUM':
        this.depth = 15;
        break;
      case 'HARD':
        this.depth = 22;
        break;
    }
  }

  /**
   * Get current depth setting
   */
  getDepth(): number {
    return this.depth;
  }
}

// Singleton instance
let engineInstance: StockfishEngine | null = null;

/**
 * Get or create Stockfish engine instance
 */
export function getStockfishEngine(difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'MEDIUM'): StockfishEngine {
  if (!engineInstance) {
    engineInstance = new StockfishEngine();
  }
  engineInstance.setDifficulty(difficulty);
  return engineInstance;
}

/**
 * Simple move generator for AI
 * In production, replace with actual Stockfish integration
 */
export async function getAIMove(
  fen: string,
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'MEDIUM',
  legalMoves: string[] = [],
): Promise<string> {
  const engine = getStockfishEngine(difficulty);

  if (legalMoves.length === 0) {
    return 'e2e4'; // Default fallback
  }

  if (difficulty === 'EASY') {
    return legalMoves[Math.floor(Math.random() * legalMoves.length)];
  }

  const bestMove = await engine.getBestMove(fen);
  if (legalMoves.includes(bestMove)) {
    return bestMove;
  }

  return legalMoves[Math.floor(Math.random() * legalMoves.length)];
}

/**
 * Initialize Stockfish engine (to be called once on app start)
 */
export async function initializeStockfish(): Promise<void> {
  // In a real implementation, this would load and initialize Stockfish WASM
  // For now, this is a placeholder
  console.log('[Stockfish] Engine initialized');
}
