'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface SessionUser {
  id: string;
  email: string;
  name: string;
  image?: string;
}

export default function Home() {
  const [session, setSession] = useState<{ user: SessionUser } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch('/api/auth/session');
        if (response.ok) {
          const data = await response.json();
          setSession(data);
        }
      } catch (error) {
        console.error('Failed to fetch session:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-full border-4 border-muted border-t-primary animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center space-y-6 mb-16">
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              ♞ KnightCore
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              The ultimate multiplayer chess platform. Play against friends, challenge an AI opponent, and climb the global leaderboard.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="p-6">
              <div className="text-4xl mb-4">🎮</div>
              <h3 className="text-xl font-semibold mb-2">Multiplayer Chess</h3>
              <p className="text-muted-foreground">
                Play real-time games with friends or random opponents. Watch your moves synchronize instantly.
              </p>
            </Card>

            <Card className="p-6">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="text-xl font-semibold mb-2">AI Opponent</h3>
              <p className="text-muted-foreground">
                Challenge Stockfish AI at different difficulty levels and improve your skills.
              </p>
            </Card>

            <Card className="p-6">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-xl font-semibold mb-2">ELO Ratings</h3>
              <p className="text-muted-foreground">
                Earn ratings, climb the leaderboard, and compete with players worldwide.
              </p>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center space-y-6 mb-12">
          <h1 className="text-4xl font-bold">Welcome back, {session.user.name}!</h1>
          <p className="text-lg text-muted-foreground">What would you like to do today?</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer">
            <Link href="/play" className="block space-y-4">
              <div className="text-5xl">♟️</div>
              <h3 className="text-2xl font-semibold">Play Chess</h3>
              <p className="text-muted-foreground">
                Start a new game against AI or wait for an opponent
              </p>
              <Button className="w-full mt-4">Play Now</Button>
            </Link>
          </Card>

          <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer">
            <Link href="/spectate" className="block space-y-4">
              <div className="text-5xl">👁️</div>
              <h3 className="text-2xl font-semibold">Spectate</h3>
              <p className="text-muted-foreground">
                Watch other players battle and learn from their games
              </p>
              <Button className="w-full mt-4" variant="outline">
                Watch Games
              </Button>
            </Link>
          </Card>

          <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer">
            <Link href="/leaderboard" className="block space-y-4">
              <div className="text-5xl">🏆</div>
              <h3 className="text-2xl font-semibold">Leaderboard</h3>
              <p className="text-muted-foreground">
                Check out your ranking and compete with top players
              </p>
              <Button className="w-full mt-4" variant="outline">
                View Rankings
              </Button>
            </Link>
          </Card>

          <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer">
            <Link href="/profile" className="block space-y-4">
              <div className="text-5xl">👤</div>
              <h3 className="text-2xl font-semibold">Profile</h3>
              <p className="text-muted-foreground">
                View your stats, game history, and customize your profile
              </p>
              <Button className="w-full mt-4" variant="outline">
                My Profile
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </main>
  );
}
