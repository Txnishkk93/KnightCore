'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { ChessBoard } from '@/components/ChessBoard';
import { PlayerInfo } from '@/components/PlayerInfo';
import { MoveHistory } from '@/components/MoveHistory';
import { GameChat } from '@/components/GameChat';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface GameData {
  id: string;
  playerWhite: { id: string; username: string; avatar?: string; ratings: { elo: number; wins: number; losses: number; draws: number } };
  playerBlack?: { id: string; username: string; avatar?: string; ratings: { elo: number; wins: number; losses: number; draws: number } };
  boardFen: string;
  status: string;
  result: string;
  gameType: string;
  moveHistory: any[];
  messages: any[];
  whiteTimeRemaining?: number;
  blackTimeRemaining?: number;
  spectators: any[];
}

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const { session } = useAuth();
  const gameId = params.gameId as string;

  const [game, setGame] = useState<GameData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMakingMove, setIsMakingMove] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    fetchGame();
    const interval = setInterval(fetchGame, 2000);
    return () => clearInterval(interval);
  }, [gameId]);

  const fetchGame = async () => {
    try {
      const res = await fetch(`/api/games/${gameId}`);
      if (!res.ok) {
        router.push('/play');
        return;
      }
      const data = await res.json();
      setGame(data);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to fetch game:', error);
    }
  };

  const handleMove = useCallback(
    async (moveUci: string) => {
      if (isMakingMove || !game) return;

      setIsMakingMove(true);
      try {
        const res = await fetch('/api/moves', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameId, move: moveUci }),
        });

        const data = await res.json();
        if (res.ok) {
          setGame((prev) =>
            prev
              ? {
                  ...prev,
                  boardFen: data.fen,
                  status: data.gameStatus,
                  result: data.gameResult,
                }
              : null,
          );
          await fetchGame();
        }
      } catch (error) {
        console.error('Failed to make move:', error);
      } finally {
        setIsMakingMove(false);
      }
    },
    [gameId, isMakingMove, game],
  );

  const handleJoinGame = async () => {
    if (!game) return;

    setIsJoining(true);
    try {
      const res = await fetch(`/api/games/${gameId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ join: true }),
      });

      if (res.ok) {
        await fetchGame();
      } else {
        const data = await res.json();
        console.error('Failed to join game:', data);
      }
    } catch (error) {
      console.error('Failed to join game:', error);
    } finally {
      setIsJoining(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    try {
      await fetch(`/api/games/${gameId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      await fetchGame();
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleResignGame = async () => {
    if (!confirm('Are you sure you want to resign?')) return;
    try {
      const winnerId =
        game?.playerWhite.id === session?.user?.id ? game?.playerBlack?.id : game?.playerWhite.id;
      await fetch(`/api/games/${gameId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'FINISHED',
          result: game?.playerWhite.id === session?.user?.id ? 'BLACK_WIN' : 'WHITE_WIN',
          winner: winnerId,
        }),
      });
      router.push('/play');
    } catch (error) {
      console.error('Failed to resign:', error);
    }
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
          <Link href="/play">
            <Button className="w-full">Back to Games</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const isPlayerInGame =
    session?.user?.id === game.playerWhite.id || session?.user?.id === game.playerBlack?.id;
  const isWhiteToMove = game.boardFen.includes(' w ');
  const canMove =
    (game.gameType === 'AI' && session?.user?.id === game.playerWhite.id) ||
    (isPlayerInGame &&
      ((isWhiteToMove && session?.user?.id === game.playerWhite.id) ||
        (!isWhiteToMove && session?.user?.id === game.playerBlack?.id)));

  const canJoinGame =
    game.status === 'WAITING_FOR_PLAYER' &&
    !game.playerBlack?.id &&
    session?.user?.id !== game.playerWhite.id;

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Game Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* White Player */}
            <PlayerInfo
              username={game.playerWhite.username}
              avatar={game.playerWhite.avatar}
              elo={game.playerWhite.ratings.elo}
              wins={game.playerWhite.ratings.wins}
              losses={game.playerWhite.ratings.losses}
              draws={game.playerWhite.ratings.draws}
              isActive={!isWhiteToMove && game.status === 'ACTIVE'}
              timeRemaining={game.whiteTimeRemaining}
            />

            {/* Chess Board */}
            {canJoinGame && (
              <Card className="p-4 mb-4 bg-red-950/10 border border-red-500/20">
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-red-200">
                    This game is waiting for an opponent. Join to start the match.
                  </p>
                  <Button onClick={handleJoinGame} disabled={isJoining} className="w-full">
                    {isJoining ? 'Joining...' : 'Join Game'}
                  </Button>
                </div>
              </Card>
            )}
            <ChessBoard
              fen={game.boardFen}
              onMove={handleMove}
              disabled={!canMove || isMakingMove}
              flipped={session?.user?.id === game.playerBlack?.id}
            />

            {/* Black Player */}
            {game.playerBlack ? (
              <PlayerInfo
                username={game.playerBlack.username}
                avatar={game.playerBlack.avatar}
                elo={game.playerBlack.ratings.elo}
                wins={game.playerBlack.ratings.wins}
                losses={game.playerBlack.ratings.losses}
                draws={game.playerBlack.ratings.draws}
                isActive={isWhiteToMove && game.status === 'ACTIVE'}
                timeRemaining={game.blackTimeRemaining}
              />
            ) : (
              <Card className="p-6 text-center">
                <p className="text-muted-foreground mb-4">Waiting for opponent...</p>
                {isPlayerInGame && (
                  <Button variant="outline" onClick={() => router.push('/play')}>
                    Back to Games
                  </Button>
                )}
              </Card>
            )}

            {/* Game Result */}
            {game.status === 'FINISHED' && (
              <Card className="p-6 text-center">
                <h3 className="text-2xl font-bold mb-2">
                  {game.result === 'WHITE_WIN'
                    ? `${game.playerWhite.username} wins!`
                    : game.result === 'BLACK_WIN'
                      ? `${game.playerBlack?.username} wins!`
                      : "It's a draw!"}
                </h3>
                <Link href="/play">
                  <Button className="mt-4">Back to Games</Button>
                </Link>
              </Card>
            )}

            {/* Resign Button */}
            {game.status === 'ACTIVE' && isPlayerInGame && (
              <Button variant="destructive" onClick={handleResignGame} className="w-full">
                Resign
              </Button>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <MoveHistory moves={game.moveHistory} />
            <GameChat messages={game.messages} onSendMessage={handleSendMessage} />
          </div>
        </div>
      </div>
    </main>
  );
}
