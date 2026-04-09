'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Game {
  id: string;
  playerWhite: { username: string; avatar?: string };
  playerBlack?: { username: string; avatar?: string };
  status: string;
  timeControl: string;
  gameType: string;
  spectators: any[];
}

export default function SpectatePage() {
  const router = useRouter();
  const [activeGames, setActiveGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchGames();
    const interval = setInterval(fetchGames, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchGames = async () => {
    try {
      const res = await fetch('/api/games?status=ACTIVE');
      const data = await res.json();
      setActiveGames(data.games || []);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to fetch games:', error);
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Spectate Games</h1>
          <p className="text-muted-foreground">
            Watch live games and learn from other players
          </p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-40 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : activeGames.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">
              No active games to spectate right now
            </p>
            <Link href="/play">
              <Button>Start Playing</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeGames.map((game) => (
              <Card
                key={game.id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div onClick={() => router.push(`/play/${game.id}`)}>
                  <div className="space-y-3">
                    <div>
                      <p className="font-semibold truncate">{game.playerWhite.username}</p>
                      <p className="text-sm text-muted-foreground">White</p>
                    </div>

                    <div className="text-center text-muted-foreground text-sm">vs</div>

                    {game.playerBlack ? (
                      <div>
                        <p className="font-semibold truncate">{game.playerBlack.username}</p>
                        <p className="text-sm text-muted-foreground">Black</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-muted-foreground">Waiting for opponent</p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-border text-xs text-muted-foreground space-y-1">
                      <p>{game.timeControl}</p>
                      <p>{game.spectators.length} watching</p>
                    </div>

                    <Button className="w-full mt-4" onClick={() => router.push(`/play/${game.id}`)}>
                      Watch Game
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
