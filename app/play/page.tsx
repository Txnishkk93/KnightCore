'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SelectValue, Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';

interface Game {
  id: string;
  playerWhite: { username: string; avatar?: string };
  playerBlack?: { username: string; avatar?: string };
  status: string;
  timeControl: string;
  gameType: string;
}

export default function PlayPage() {
  const router = useRouter();
  const { session, isLoading: status } = useAuth();
  const [activeGames, setActiveGames] = useState<Game[]>([]);
  const [waitingGames, setWaitingGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTimeControl, setSelectedTimeControl] = useState('RAPID');
  const [selectedDifficulty, setSelectedDifficulty] = useState('MEDIUM');
  const [isCreating, setIsCreating] = useState(false);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <p className="mb-4">Please sign in to play chess.</p>
          <Link href="/auth/login">
            <Button className="w-full">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  useEffect(() => {
    fetchGames();
    const interval = setInterval(fetchGames, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchGames = async () => {
    try {
      const res = await fetch('/api/games?status=WAITING_FOR_PLAYER');
      const data = await res.json();
      setWaitingGames(data.games || []);

      const res2 = await fetch('/api/games?status=ACTIVE');
      const data2 = await res2.json();
      setActiveGames(data2.games || []);

      setIsLoading(false);
    } catch (error) {
      console.error('Failed to fetch games:', error);
      setIsLoading(false);
    }
  };

  const createNewGame = async (gameType: 'MULTIPLAYER' | 'AI') => {
    setIsCreating(true);
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameType,
          timeControl: selectedTimeControl,
          difficulty: gameType === 'AI' ? selectedDifficulty : undefined,
        }),
      });

      const game = await res.json();
      router.push(`/play/${game.id}`);
    } catch (error) {
      console.error('Failed to create game:', error);
      setIsCreating(false);
    }
  };

  const joinGame = (gameId: string) => {
    router.push(`/play/${gameId}`);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-12">Play Chess</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Create Game Section */}
          <div className="md:col-span-1">
            <Card className="p-6 space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-4">New Game</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Time Control</label>
                    <Select value={selectedTimeControl} onValueChange={setSelectedTimeControl}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BULLET">Bullet (1+0)</SelectItem>
                        <SelectItem value="BLITZ">Blitz (5+0)</SelectItem>
                        <SelectItem value="RAPID">Rapid (10+0)</SelectItem>
                        <SelectItem value="CLASSICAL">Classical (30+0)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    onClick={() => createNewGame('MULTIPLAYER')}
                    disabled={isCreating}
                    className="w-full"
                  >
                    {isCreating ? 'Creating...' : 'Create Multiplayer Game'}
                  </Button>

                  <div className="border-t pt-4">
                    <label className="block text-sm font-medium mb-2">AI Difficulty</label>
                    <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EASY">Easy</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HARD">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    onClick={() => createNewGame('AI')}
                    disabled={isCreating}
                    variant="outline"
                    className="w-full"
                  >
                    {isCreating ? 'Creating...' : 'Play vs AI'}
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Available Games Section */}
          <div className="md:col-span-2 space-y-8">
            {/* Waiting Games */}
            <div>
              <h2 className="text-2xl font-bold mb-4">Games Waiting for Opponent</h2>
              {isLoading ? (
                <div className="grid gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : waitingGames.length === 0 ? (
                <Card className="p-6 text-center text-muted-foreground">
                  No games waiting for opponent
                </Card>
              ) : (
                <div className="grid gap-3">
                  {waitingGames.map((game) => (
                    <Card key={game.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{game.playerWhite.username}</p>
                          <p className="text-sm text-muted-foreground">
                            {game.timeControl} • {game.gameType}
                          </p>
                        </div>
                        <Button onClick={() => joinGame(game.id)} size="sm">
                          Join
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Active Games */}
            <div>
              <h2 className="text-2xl font-bold mb-4">Active Games</h2>
              {activeGames.length === 0 ? (
                <Card className="p-6 text-center text-muted-foreground">
                  No active games
                </Card>
              ) : (
                <div className="grid gap-3">
                  {activeGames.map((game) => (
                    <Card key={game.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">
                            {game.playerWhite.username} vs{' '}
                            {game.playerBlack?.username || 'Waiting...'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {game.timeControl} • {game.gameType}
                          </p>
                        </div>
                        <Button variant="outline" onClick={() => joinGame(game.id)} size="sm">
                          Watch
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
