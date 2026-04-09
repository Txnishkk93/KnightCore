import { NextRequest, NextResponse } from 'next/server';
import { createChessGame, getLegalMoves } from '@/lib/chess-logic';
import { getAIMove } from '@/lib/stockfish';

export async function POST(request: NextRequest) {
  try {
    const { fen, difficulty } = await request.json();

    if (!fen) {
      return NextResponse.json(
        { message: 'FEN position is required' },
        { status: 400 },
      );
    }

    // Get legal moves
    const moves = getLegalMoves(fen) as any[];
    const legalMoves = moves.map((m) => m.uci || `${m.from}${m.to}`);

    if (legalMoves.length === 0) {
      return NextResponse.json(
        { message: 'No legal moves available' },
        { status: 400 },
      );
    }

    // Get AI move
    const aiMove = await getAIMove(fen, difficulty || 'MEDIUM', legalMoves);

    // Validate the move by trying to make it
    const game = createChessGame(fen);
    if (!game.isValidMove(aiMove)) {
      // Fallback to first legal move
      return NextResponse.json({
        move: legalMoves[0],
        moveNotation: moves[0].san,
      });
    }

    // Get the SAN notation for the move
    const moveData = moves.find((m) => (m.uci || `${m.from}${m.to}`) === aiMove);

    return NextResponse.json({
      move: aiMove,
      moveNotation: moveData?.san || aiMove,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to calculate AI move';
    return NextResponse.json(
      { message },
      { status: 400 },
    );
  }
}
