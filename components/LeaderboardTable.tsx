'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  isLoading?: boolean;
}

export function LeaderboardTable({ entries, isLoading = false }: LeaderboardTableProps) {
  if (isLoading) {
    return (
      <Card className="p-4">
        <div className="space-y-3">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-12 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted border-b border-border">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Rank</th>
              <th className="px-4 py-3 text-left font-semibold">Player</th>
              <th className="px-4 py-3 text-right font-semibold">ELO</th>
              <th className="px-4 py-3 text-right font-semibold">Wins</th>
              <th className="px-4 py-3 text-right font-semibold">Losses</th>
              <th className="px-4 py-3 text-right font-semibold">Draws</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, idx) => (
              <tr
                key={entry.rank}
                className={`border-b border-border hover:bg-muted/50 transition-colors ${
                  idx === 0 ? 'bg-yellow-50 dark:bg-yellow-950/30' : ''
                }`}
              >
                <td className="px-4 py-3 font-semibold">
                  {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={entry.user.avatar} />
                      <AvatarFallback className="text-xs">
                        {entry.user.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{entry.user.username}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-semibold text-primary">
                  {entry.elo}
                </td>
                <td className="px-4 py-3 text-right text-green-600 font-medium">
                  {entry.wins}
                </td>
                <td className="px-4 py-3 text-right text-red-600 font-medium">
                  {entry.losses}
                </td>
                <td className="px-4 py-3 text-right text-gray-600 font-medium">
                  {entry.draws}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {entries.length === 0 && (
        <div className="p-8 text-center text-muted-foreground">
          No players yet
        </div>
      )}
    </Card>
  );
}
