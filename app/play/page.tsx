'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SelectValue, Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Users,
  Bot,
  Clock,
  Zap,
  Flame,
  Brain,
  Crown,
  Copy,
  Share2,
  Play,
  Eye,
  Trophy,
  Target
} from 'lucide-react';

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
  const [roomId, setRoomId] = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [aiPersonality, setAiPersonality] = useState('HUMAN_LIKE');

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

  useEffect(() => {
    if (!session) return;

    fetchGames();
    const interval = setInterval(fetchGames, 5000);
    return () => clearInterval(interval);
  }, [session]);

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
      console.log('Created game:', game);

      if (!game.id) {
        console.error('Game created but no ID returned:', game);
        setIsCreating(false);
        return;
      }

      router.push(`/play/${game.id}`);
    } catch (error) {
      console.error('Failed to create game:', error);
      setIsCreating(false);
    }
  };

  const createRoomWithId = async () => {
    if (!roomId.trim()) return;

    setIsCreating(true);
    try {
      // For now, we'll just create a regular game
      // In a real implementation, you'd store the custom room ID
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameType: 'MULTIPLAYER',
          timeControl: selectedTimeControl,
          roomId: roomId.trim(),
        }),
      });

      const game = await res.json();
      const destination = roomId.trim() || game.roomId || game.id;
      router.push(`/play/${destination}`);
    } catch (error) {
      console.error('Failed to create room:', error);
      setIsCreating(false);
    }
  };

  const joinGame = (gameId: string) => {
    router.push(`/play/${gameId}`);
  };

  const joinRoomById = () => {
    if (joinRoomId.trim()) {
      router.push(`/play/${joinRoomId.trim()}`);
    }
  };

  const copyRoomId = () => {
    if (roomId) {
      navigator.clipboard.writeText(roomId);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="p-8 max-w-md glassmorphism">
          <div className="text-center">
            <div className="text-6xl mb-4">♞</div>
            <h2 className="text-2xl font-bold mb-2">Welcome to KnightCore</h2>
            <p className="text-muted-foreground mb-6">Please sign in to start playing chess.</p>
            <Link href="/auth/login">
              <Button className="w-full glow-primary">Sign In</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            KnightCore Arena
          </h1>
          <p className="text-xl text-muted-foreground">Choose your battleground</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Game Creation Section */}
          <div className="space-y-6">
            {/* Multiplayer Section */}
            <Card className="p-6 glassmorphism">
              <div className="flex items-center gap-3 mb-6">
                <Users className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Multiplayer</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Time Control</label>
                  <Select value={selectedTimeControl} onValueChange={setSelectedTimeControl}>
                    <SelectTrigger className="neon-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BULLET">
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-yellow-500" />
                          Bullet (1+0)
                        </div>
                      </SelectItem>
                      <SelectItem value="BLITZ">
                        <div className="flex items-center gap-2">
                          <Flame className="h-4 w-4 text-orange-500" />
                          Blitz (5+0)
                        </div>
                      </SelectItem>
                      <SelectItem value="RAPID">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-blue-500" />
                          Rapid (10+0)
                        </div>
                      </SelectItem>
                      <SelectItem value="CLASSICAL">
                        <div className="flex items-center gap-2">
                          <Crown className="h-4 w-4 text-purple-500" />
                          Classical (30+0)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={() => createNewGame('MULTIPLAYER')}
                  disabled={isCreating}
                  className="w-full glow-primary"
                  size="lg"
                >
                  <Play className="mr-2 h-4 w-4" />
                  {isCreating ? 'Creating...' : 'Create Game'}
                </Button>

                <Separator />

                {/* Custom Room ID */}
                <div>
                  <label className="block text-sm font-medium mb-2">Custom Room ID</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter room ID"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      className="neon-border"
                    />
                    <Button
                      variant="outline"
                      onClick={copyRoomId}
                      disabled={!roomId}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button
                    onClick={createRoomWithId}
                    disabled={isCreating || !roomId.trim()}
                    variant="outline"
                    className="w-full mt-2"
                  >
                    <Share2 className="mr-2 h-4 w-4" />
                    Create Private Room
                  </Button>
                </div>

                <Separator />

                {/* Join Room */}
                <div>
                  <label className="block text-sm font-medium mb-2">Join Room</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter room ID"
                      value={joinRoomId}
                      onChange={(e) => setJoinRoomId(e.target.value)}
                      className="neon-border"
                    />
                    <Button
                      onClick={joinRoomById}
                      disabled={!joinRoomId.trim()}
                      variant="outline"
                    >
                      Join
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* AI Arena Section */}
            <Card className="p-6 glassmorphism">
              <div className="flex items-center gap-3 mb-6">
                <Bot className="h-6 w-6 text-accent" />
                <h2 className="text-2xl font-bold">AI Arena</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">AI Difficulty</label>
                  <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                    <SelectTrigger className="neon-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EASY">
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-green-500" />
                          Easy (1200 ELO)
                        </div>
                      </SelectItem>
                      <SelectItem value="MEDIUM">
                        <div className="flex items-center gap-2">
                          <Brain className="h-4 w-4 text-blue-500" />
                          Medium (1500 ELO)
                        </div>
                      </SelectItem>
                      <SelectItem value="HARD">
                        <div className="flex items-center gap-2">
                          <Trophy className="h-4 w-4 text-red-500" />
                          Hard (1800 ELO)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">AI Personality</label>
                  <Select value={aiPersonality} onValueChange={setAiPersonality}>
                    <SelectTrigger className="neon-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AGGRESSIVE">Aggressive</SelectItem>
                      <SelectItem value="DEFENSIVE">Defensive</SelectItem>
                      <SelectItem value="HUMAN_LIKE">Human-like</SelectItem>
                      <SelectItem value="RANDOM">Random</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={() => createNewGame('AI')}
                  disabled={isCreating}
                  variant="outline"
                  className="w-full glow-accent"
                  size="lg"
                >
                  <Bot className="mr-2 h-4 w-4" />
                  {isCreating ? 'Starting...' : 'Play vs AI'}
                </Button>
              </div>
            </Card>
          </div>

          {/* Games List Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Waiting Games */}
            <Card className="p-6 glassmorphism">
              <div className="flex items-center gap-3 mb-6">
                <Clock className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Open Challenges</h2>
                <Badge variant="secondary" className="ml-auto">
                  {waitingGames.length}
                </Badge>
              </div>

              {isLoading ? (
                <div className="grid gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-20 bg-muted/50 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : waitingGames.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No open challenges</p>
                  <p className="text-sm text-muted-foreground">Create a game to get started!</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {waitingGames.map((game) => (
                    <Card key={game.id} className="p-4 hover:bg-accent/5 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold">{game.playerWhite.username}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {game.timeControl}
                              <Badge variant="outline" className="text-xs">
                                {game.gameType}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <Button
                          onClick={() => joinGame(game.id)}
                          size="sm"
                          className="glow-primary"
                        >
                          Join
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>

            {/* Active Games */}
            <Card className="p-6 glassmorphism">
              <div className="flex items-center gap-3 mb-6">
                <Play className="h-6 w-6 text-accent" />
                <h2 className="text-2xl font-bold">Live Games</h2>
                <Badge variant="secondary" className="ml-auto">
                  {activeGames.length}
                </Badge>
              </div>

              {activeGames.length === 0 ? (
                <div className="text-center py-8">
                  <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No live games</p>
                  <p className="text-sm text-muted-foreground">Games will appear here when active</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {activeGames.map((game) => (
                    <Card key={game.id} className="p-4 hover:bg-accent/5 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
                            <Play className="h-5 w-5 text-accent" />
                          </div>
                          <div>
                            <p className="font-semibold">
                              {game.playerWhite.username} vs {game.playerBlack?.username || 'AI'}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {game.timeControl}
                              <Badge variant="outline" className="text-xs">
                                {game.gameType}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => joinGame(game.id)}
                          size="sm"
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          Watch
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
