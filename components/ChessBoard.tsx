'use client';

import { useState, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import { createChessGame } from '@/lib/chess-logic';

interface ChessBoardProps {
  fen?: string;
  onMove?: (move: string) => void;
  disabled?: boolean;
  flipped?: boolean;
  lastMove?: string;
  checkSquare?: string;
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

export function ChessBoard({
  fen,
  onMove,
  disabled = false,
  flipped = false,
  lastMove,
  checkSquare
}: ChessBoardProps) {
  const [board, setBoard] = useState<any[]>([]);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [draggedPiece, setDraggedPiece] = useState<Square | null>(null);
  const [currentFen, setCurrentFen] = useState(
    fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  );

  useEffect(() => {
    const game = createChessGame(currentFen);
    setBoard(game.getBoard());
  }, [currentFen]);

  useEffect(() => {
    if (fen && fen !== currentFen) {
      setCurrentFen(fen);
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  }, [fen, currentFen]);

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

  const isLastMoveSquare = (square: string) => {
    if (!lastMove || lastMove.length < 4) return false;
    const from = lastMove.slice(0, 2);
    const to = lastMove.slice(2, 4);
    return square === from || square === to;
  };

  const renderPiece = (piece: any, square: string) => {
    if (!piece) return null;
    const isSelected = selectedSquare === square;
    const isDragged = draggedPiece === square;

    return (
      <div
        className={`
          chess-piece select-none transition-all duration-200
          ${isSelected ? 'chess-piece-selected' : ''}
          ${isDragged ? 'opacity-50' : ''}
        `}
        style={{
          fontSize: '3rem',
          lineHeight: 1,
          filter: isSelected ? 'drop-shadow(0 0 8px rgba(34, 197, 94, 0.6))' : undefined,
        }}
      >
        {PIECE_SYMBOLS[piece.color === 'w' ? piece.type.toUpperCase() : piece.type]}
      </div>
    );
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
      const isLastMove = isLastMoveSquare(square);
      const isCheck = checkSquare === square;

      squares.push(
        <div
          key={`${file}-${rank}`}
          onClick={() => handleSquareClick(actualFile, actualRank)}
          className={`
            w-full aspect-square flex items-center justify-center cursor-pointer
            relative transition-all duration-200
            ${isLight ? 'chess-square-light' : 'chess-square-dark'}
            ${isSelected ? 'chess-square-highlight' : ''}
            ${isLastMove ? 'chess-square-last-move' : ''}
            ${isCheck ? 'chess-square-check' : ''}
            hover:brightness-110
          `}
        >
          {/* Legal move indicator */}
          {isLegal && !piece && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-4 h-4 bg-primary/60 rounded-full glow-primary"></div>
            </div>
          )}

          {/* Capture indicator */}
          {isLegal && piece && (
            <div className="absolute inset-0 border-4 border-primary/60 rounded-lg glow-primary"></div>
          )}

          {/* Piece */}
          {renderPiece(piece, square)}

          {/* Square coordinates for debugging (optional) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="absolute bottom-0 right-0 text-xs text-muted-foreground/50 p-1">
              {square}
            </div>
          )}
        </div>,
      );
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Board container with glow effect */}
      <div className="relative p-4 bg-card rounded-2xl border border-border/50 shadow-2xl">
        <div className="grid grid-cols-8 gap-0 border-2 border-border rounded-xl overflow-hidden shadow-inner">
          {squares}
        </div>

        {/* File labels */}
        <div className="absolute -bottom-6 left-4 right-4 flex justify-between text-sm text-muted-foreground">
          {FILES.map((file) => (
            <span key={file} className="w-8 text-center">{file}</span>
          ))}
        </div>

        {/* Rank labels */}
        <div className="absolute -left-6 top-4 bottom-4 flex flex-col justify-between text-sm text-muted-foreground">
          {RANKS.map((rank) => (
            <span key={rank} className="h-8 flex items-center">{rank}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
