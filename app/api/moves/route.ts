import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { ChessGame } from '@/lib/chess-logic';
import { getAIMove } from '@/lib/stockfish';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { gameId, move } = await request.json();

    if (!gameId || !move) {
      return NextResponse.json(
        { message: 'Game ID and move are required' },
        { status: 400 },
      );
    }

    // Get the game
    const game = await db.game.findUnique({
      where: { id: gameId },
      include: {
        moveHistory: { orderBy: { timestamp: 'asc' } },
      },
    });

    if (!game) {
      return NextResponse.json({ message: 'Game not found' }, { status: 404 });
    }

    // Verify user is part of the game
    if (game.playerWhiteId !== session.user.id && game.playerBlackId !== session.user.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    // Create a chess game instance from current position
    const chessGame = new ChessGame(game.boardFen);

    // Validate the move
    if (!chessGame.isValidMove(move)) {
      return NextResponse.json(
        { message: 'Invalid move' },
        { status: 400 },
      );
    }

    // Make the move
    chessGame.makeMove(move);
    const newFen = chessGame.getFen();

    // Determine move notation
    const allMoves = new ChessGame(game.boardFen).getMovesDetailed() as any[];
    const moveData = allMoves.find((m) => {
      if (typeof move === 'string') {
        return (
          m.san === move ||
          `${m.from}${m.to}`.toLowerCase() === move.toLowerCase() ||
          `${m.from}${m.to}${m.promotion || ''}`.toLowerCase() === move.toLowerCase()
        );
      } else {
        return m.from === move.from && m.to === move.to;
      }
    });

    const san = moveData?.san || move;

    // Save the move
    const savedMove = await db.move.create({
      data: {
        gameId,
        userId: session.user.id,
        san: san,
        uci: typeof move === 'string' ? moveData?.uci : `${move.from}${move.to}`,
        fen: newFen,
        moveNumber: game.moveHistory.length + 1,
      },
    });

    // Update game FEN
    const status = chessGame.getStatus();
    let gameStatus = game.status;
    let gameResult = game.result;

    if (status.isCheckmate) {
      gameStatus = 'FINISHED';
      gameResult = chessGame.getTurn() === 'w' ? 'BLACK_WIN' : 'WHITE_WIN';
    } else if (status.isStalemate) {
      gameStatus = 'FINISHED';
      gameResult = 'DRAW';
    }

    let finalFen = newFen;
    let finalPgn = chessGame.getPgn();
    let finalGameStatus = gameStatus;
    let finalGameResult = gameResult;

    if (
      game.gameType === 'AI' &&
      !game.playerBlackId &&
      session.user.id === game.playerWhiteId &&
      finalGameStatus === 'ACTIVE'
    ) {
      const aiChessGame = new ChessGame(newFen);
      const aiLegalMoves = aiChessGame.getMovesDetailed() as any[];
      const legalUciMoves = aiLegalMoves.map((m) => m.uci || `${m.from}${m.to}`);
      const aiMove = await getAIMove(newFen, game.difficulty, legalUciMoves);

      if (aiMove && aiChessGame.isValidMove(aiMove)) {
        aiChessGame.makeMove(aiMove);
        const aiFen = aiChessGame.getFen();
        const aiMoveData = aiLegalMoves.find(
          (m) => (m.uci || `${m.from}${m.to}`).toLowerCase() === aiMove.toLowerCase(),
        );

        await db.move.create({
          data: {
            gameId,
            userId: session.user.id,
            san: aiMoveData?.san || aiMove,
            uci: aiMoveData?.uci || aiMove,
            fen: aiFen,
            moveNumber: game.moveHistory.length + 2,
          },
        });

        const aiStatus = aiChessGame.getStatus();
        if (aiStatus.isCheckmate) {
          finalGameStatus = 'FINISHED';
          finalGameResult = aiChessGame.getTurn() === 'w' ? 'BLACK_WIN' : 'WHITE_WIN';
        } else if (aiStatus.isStalemate) {
          finalGameStatus = 'FINISHED';
          finalGameResult = 'DRAW';
        }

        finalFen = aiFen;
        finalPgn = aiChessGame.getPgn();
      }
    }

    await db.game.update({
      where: { id: gameId },
      data: {
        boardFen: finalFen,
        pgn: finalPgn,
        status: finalGameStatus,
        result: finalGameResult,
      },
    });

    return NextResponse.json({
      move: savedMove,
      gameStatus: finalGameStatus,
      gameResult: finalGameResult,
      fen: finalFen,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to make move';
    return NextResponse.json(
      { message },
      { status: 400 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const gameId = searchParams.get('gameId');
    const limit = parseInt(searchParams.get('limit') || '100');

    if (!gameId) {
      return NextResponse.json(
        { message: 'Game ID is required' },
        { status: 400 },
      );
    }

    const moves = await db.move.findMany({
      where: { gameId },
      orderBy: { timestamp: 'asc' },
      take: limit,
    });

    return NextResponse.json(moves);
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch moves' },
      { status: 500 },
    );
  }
}
