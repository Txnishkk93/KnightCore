'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';

interface PlayerInfoProps {
  username: string;
  avatar?: string;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
  isActive?: boolean;
  timeRemaining?: number;
}

export function PlayerInfo({
  username,
  avatar,
  elo,
  wins,
  losses,
  draws,
  isActive = false,
  timeRemaining,
}: PlayerInfoProps) {
  const formatTime = (ms: number) => {
    if (ms <= 0) return '0:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <Card className={`p-4 ${isActive ? 'ring-2 ring-primary' : ''}`}>
      <div className="flex items-center gap-3 mb-3">
        <Avatar>
          <AvatarImage src={avatar} />
          <AvatarFallback>{username.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="font-semibold text-sm">{username}</h3>
          <p className="text-xs text-muted-foreground">ELO: {elo}</p>
        </div>
      </div>

      {timeRemaining !== undefined && (
        <div
          className={`text-2xl font-mono font-bold text-center mb-3 ${
            timeRemaining < 10000 ? 'text-red-500' : ''
          }`}
        >
          {formatTime(timeRemaining)}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="text-center">
          <p className="text-muted-foreground">Wins</p>
          <p className="font-semibold text-green-600">{wins}</p>
        </div>
        <div className="text-center">
          <p className="text-muted-foreground">Losses</p>
          <p className="font-semibold text-red-600">{losses}</p>
        </div>
        <div className="text-center">
          <p className="text-muted-foreground">Draws</p>
          <p className="font-semibold text-gray-600">{draws}</p>
        </div>
      </div>
    </Card>
  );
}
