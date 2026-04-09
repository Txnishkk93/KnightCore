'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChessBoard } from '@/components/ChessBoard';
import { PlayerInfo } from '@/components/PlayerInfo';
import { MoveHistory } from '@/components/MoveHistory';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { createChessGame } from '@/lib/chess-logic';

interface GameData {
  id: string;
  playerWhite: {
    id: string;
    username: string;
    avatar?: string;
    ratings: { elo: number; wins: number; losses: number; draws: number };
  };
  playerBlack?: {
    id: string;
    username: string;
    avatar?: string;
    ratings: { elo: number; wins: number; losses: number; draws: number };
  };
  boardFen: string;
  pgn: string;
  status: string;
  result: string;
  moveHistory: any[];
  startedAt?: string;
  endedAt?: string;
}

export default function ReplayPage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.gameId as string;

  const [game, setGame] = useState<GameData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  const [currentFen, setCurrentFen] = useState(
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  );

  useEffect(() => {
    fetchGame();
  }, [gameId]);

  useEffect(() => {
    if (game && game.moveHistory.length > 0) {
      const chess = createChessGame();
      for (let i = 0; i <= currentMoveIndex; i++) {
        if (game.moveHistory[i]) {
          chess.makeMove(game.moveHistory[i].san);
        }
      }
      setCurrentFen(chess.getFen());
    }
  }, [currentMoveIndex, game]);

  const fetchGame = async () => {
    try {
      const res = await fetch(`/api/games/${gameId}`);
      if (!res.ok) {
        router.push('/play');
        return;
      }
      const data = await res.json();
      setGame(data);
    } catch (error) {
      console.error('Failed to fetch game:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMovePrevious = () => {
    setCurrentMoveIndex(Math.max(0, currentMoveIndex - 1));
  };

  const handleMoveNext = () => {
    if (game) {
      setCurrentMoveIndex(Math.min(game.moveHistory.length - 1, currentMoveIndex + 1));
    }
  };

  const handleMoveSelect = (moveNumber: number) => {
    setCurrentMoveIndex(moveNumber - 1);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-full border-4 border-muted border-t-primary animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading game...</p>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <p className="mb-4">Game not found</p>
          <Link href="/profile">
            <Button className="w-full">Back to Profile</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* White Player */}
            <PlayerInfo
              username={game.playerWhite.username}
              avatar={game.playerWhite.avatar}
              elo={game.playerWhite.ratings.elo}
              wins={game.playerWhite.ratings.wins}
              losses={game.playerWhite.ratings.losses}
              draws={game.playerWhite.ratings.draws}
            />

            {/* Chess Board */}
            <ChessBoard fen={currentFen} disabled={true} />

            {/* Black Player */}
            {game.playerBlack && (
              <PlayerInfo
                username={game.playerBlack.username}
                avatar={game.playerBlack.avatar}
                elo={game.playerBlack.ratings.elo}
                wins={game.playerBlack.ratings.wins}
                losses={game.playerBlack.ratings.losses}
                draws={game.playerBlack.ratings.draws}
              />
            )}

            {/* Game Result */}
            <Card className="p-6 text-center">
              <h3 className="text-2xl font-bold mb-2">
                {game.result === 'WHITE_WIN'
                  ? `${game.playerWhite.username} wins!`
                  : game.result === 'BLACK_WIN'
                    ? `${game.playerBlack?.username} wins!`
                    : "It's a draw!"}
              </h3>
              {game.startedAt && (
                <p className="text-sm text-muted-foreground">
                  Played on {new Date(game.startedAt).toLocaleDateString()}
                </p>
              )}
            </Card>

            {/* Controls */}
            <div className="flex gap-2">
              <Button
                onClick={() => setCurrentMoveIndex(0)}
                variant="outline"
                className="flex-1"
              >
                Start
              </Button>
              <Button onClick={handleMovePrevious} variant="outline" className="flex-1">
                Previous
              </Button>
              <Button onClick={handleMoveNext} variant="outline" className="flex-1">
                Next
              </Button>
              <Button
                onClick={() => game && setCurrentMoveIndex(game.moveHistory.length - 1)}
                variant="outline"
                className="flex-1"
              >
                End
              </Button>
            </div>

            <Link href="/profile">
              <Button className="w-full" variant="outline">
                Back to Profile
              </Button>
            </Link>
          </div>

          <div>
            <MoveHistory
              moves={game.moveHistory}
              onMoveSelect={handleMoveSelect}
              selectedMoveNumber={currentMoveIndex + 1}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
