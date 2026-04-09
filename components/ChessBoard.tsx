'use client';

import { useState, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import { createChessGame } from '@/lib/chess-logic';

interface ChessBoardProps {
  fen?: string;
  onMove?: (move: string) => void;
  disabled?: boolean;
  flipped?: boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const PIECE_SYMBOLS: { [key: string]: string } = {
  p: '♟️',
  n: '♞',
  b: '♝',
  r: '♜',
  q: '♛',
  k: '♚',
  P: '♙',
  N: '♘',
  B: '♗',
  R: '♖',
  Q: '♕',
  K: '♔',
};

export function ChessBoard({ fen, onMove, disabled = false, flipped = false }: ChessBoardProps) {
  const [board, setBoard] = useState<any[]>([]);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [currentFen, setCurrentFen] = useState(
    fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  );

  useEffect(() => {
    const game = createChessGame(currentFen);
    setBoard(game.getBoard());
  }, [currentFen]);

  const handleSquareClick = (file: number, rank: number) => {
    if (disabled) return;

    const square = `${FILES[file]}${RANKS[rank]}` as Square;

    // If we had a selection, try to move
    if (selectedSquare) {
      const game = createChessGame(currentFen);
      const moveStr = selectedSquare + square;

      // Try move with promotion if on back rank
      let moveResult = game.makeMove(moveStr);

      // If not successful, clear selection and try again
      if (!moveResult) {
        setSelectedSquare(square);
        const game2 = createChessGame(currentFen);
        setLegalMoves(
          game2.getMoves({ square, verbose: true }).map((m: any) => m.to),
        );
        return;
      }

      // Move was successful
      const newFen = game.getFen();
      setCurrentFen(newFen);
      setSelectedSquare(null);
      setLegalMoves([]);

      if (onMove) {
        onMove(moveStr);
      }

      return;
    }

    // Select a square
    setSelectedSquare(square);
    const game = createChessGame(currentFen);
    const moves = game.getMoves({ square, verbose: true });
    setLegalMoves(moves.map((m: any) => m.to));
  };

  const isLightSquare = (file: number, rank: number) => {
    return (file + rank) % 2 === 0;
  };

  const renderPiece = (piece: any) => {
    if (!piece) return null;
    return PIECE_SYMBOLS[piece.color === 'w' ? piece.type.toUpperCase() : piece.type];
  };

  const squares = [];
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const actualFile = flipped ? 7 - file : file;
      const actualRank = flipped ? 7 - rank : rank;
      const square = `${FILES[actualFile]}${RANKS[actualRank]}` as Square;
      const piece = board[actualRank]?.[actualFile];
      const isSelected = selectedSquare === square;
      const isLegal = legalMoves.includes(square);
      const isLight = isLightSquare(actualFile, actualRank);

      squares.push(
        <div
          key={`${file}-${rank}`}
          onClick={() => handleSquareClick(actualFile, actualRank)}
          className={`
            w-full aspect-square flex items-center justify-center cursor-pointer
            transition-colors text-4xl font-bold
            ${
              isSelected
                ? 'bg-yellow-400'
                : isLight
                  ? 'bg-amber-100 hover:bg-amber-200'
                  : 'bg-amber-700 hover:bg-amber-800'
            }
            ${isLegal ? 'ring-4 ring-green-500' : ''}
          `}
        >
          {renderPiece(piece)}
        </div>,
      );
    }
  }

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="grid grid-cols-8 gap-0 border-4 border-amber-900 shadow-lg">
        {squares}
      </div>
    </div>
  );
}
