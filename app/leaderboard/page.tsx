'use client';

import { useEffect, useState } from 'react';
import { LeaderboardTable } from '@/components/LeaderboardTable';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface LeaderboardEntry {
  rank: number;
  user: {
    id: string;
    username: string;
    avatar?: string;
  };
  elo: number;
  wins: number;
  losses: number;
  draws: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredLeaderboard, setFilteredLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredLeaderboard(leaderboard);
    } else {
      setFilteredLeaderboard(
        leaderboard.filter((entry) =>
          entry.user.username.toLowerCase().includes(searchQuery.toLowerCase()),
        ),
      );
    }
  }, [leaderboard, searchQuery]);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard?limit=100');
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Global Leaderboard</h1>
          <p className="text-muted-foreground">
            See where you stand against the best players in KnightCore
          </p>
        </div>

        <Card className="p-4 mb-6">
          <Input
            type="text"
            placeholder="Search for a player..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Card>

        <div className="grid gap-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">
                {searchQuery ? `Search Results for "${searchQuery}"` : 'Top Players'}
              </h2>
              <p className="text-sm text-muted-foreground">
                Showing {Math.min(filteredLeaderboard.length, 100)} of {leaderboard.length} players
              </p>
            </div>
            <LeaderboardTable entries={filteredLeaderboard} isLoading={isLoading} />
          </div>
        </div>

        {!isLoading && filteredLeaderboard.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">
              {searchQuery ? 'No players found matching your search' : 'No players on the leaderboard yet'}
            </p>
          </Card>
        )}
      </div>
    </main>
  );
}
