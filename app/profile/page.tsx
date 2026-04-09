'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface UserProfile {
  id: string;
  username?: string;
  email: string;
  avatar?: string;
  bio?: string;
  ratings?: { elo: number; wins: number; losses: number; draws: number } | null;
  gamesAsWhite: any[];
  gamesAsBlack: any[];
  createdAt: string;
}

export default function ProfilePage() {
  const { session, isLoading: isAuthLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');

  if (!session && !isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <p className="mb-4">Please sign in to view your profile.</p>
          <Link href="/auth/login">
            <Button className="w-full">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  useEffect(() => {
    if (session?.user?.id) {
      fetchProfile();
    }
  }, [session?.user?.id]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/users/${session?.user?.id}`);
      const data = await res.json();
      setProfile(data);
      setBio(data.bio || '');
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateBio = async () => {
    try {
      const res = await fetch(`/api/users/${session?.user?.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio }),
      });
      if (res.ok) {
        await fetchProfile();
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-full border-4 border-muted border-t-primary animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <p className="mb-4">Profile not found</p>
          <Link href="/">
            <Button className="w-full">Back Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const allGames = [
    ...(profile.gamesAsWhite || []),
    ...(profile.gamesAsBlack || []),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const winRate =
    (profile.ratings?.wins || 0) + (profile.ratings?.losses || 0) + (profile.ratings?.draws || 0) === 0
      ? 0
      : Math.round(
          ((profile.ratings?.wins || 0) /
            ((profile.ratings?.wins || 0) + (profile.ratings?.losses || 0) + (profile.ratings?.draws || 0))) *
            100,
        );

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="max-w-3xl mx-auto">
        <Card className="p-8 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={profile.avatar} />
                <AvatarFallback className="text-xl">
                  {(profile.username || 'U').slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-4xl font-bold mb-2">{profile.username || 'User'}</h1>
                <p className="text-muted-foreground mb-4">{profile.email}</p>
                <div className="text-sm text-muted-foreground">
                  Member since {new Date(profile.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
            <Button onClick={() => setIsEditing(!isEditing)} variant="outline">
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>

          {/* Bio Section */}
          {isEditing ? (
            <div className="space-y-4 mb-6 border-t pt-6">
              <div>
                <label className="block text-sm font-medium mb-2">Bio</label>
                <Input
                  placeholder="Tell us about yourself"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="min-h-24 p-3"
                />
              </div>
              <Button onClick={handleUpdateBio}>Save Changes</Button>
            </div>
          ) : (
            profile.bio && (
              <div className="border-t pt-6 mb-6">
                <p className="text-muted-foreground">{profile.bio}</p>
              </div>
            )
          )}
        </Card>

        {/* Stats Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Rating</h3>
            <div className="text-5xl font-bold text-primary mb-2">{profile.ratings?.elo || 1200}</div>
            <p className="text-muted-foreground">Your current ELO rating</p>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Win Rate</h3>
            <div className="text-5xl font-bold mb-2">{winRate}%</div>
            <p className="text-muted-foreground">
              {profile.ratings?.wins || 0} wins out of{' '}
              {(profile.ratings?.wins || 0) + (profile.ratings?.losses || 0) + (profile.ratings?.draws || 0)} games
            </p>
          </Card>
        </div>

        {/* Detailed Stats */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Game Statistics</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{profile.ratings?.wins || 0}</p>
              <p className="text-sm text-muted-foreground">Wins</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{profile.ratings?.losses || 0}</p>
              <p className="text-sm text-muted-foreground">Losses</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-600">{profile.ratings?.draws || 0}</p>
              <p className="text-sm text-muted-foreground">Draws</p>
            </div>
          </div>
        </Card>

        {/* Recent Games */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Games</h3>
          {allGames.length === 0 ? (
            <p className="text-muted-foreground">No games played yet</p>
          ) : (
            <div className="space-y-3">
              {allGames.slice(0, 10).map((game) => (
                <div key={game.id} className="flex items-center justify-between p-3 rounded bg-muted">
                  <div>
                    <p className="font-medium">
                      {new Date(game.createdAt).toLocaleDateString()} at{' '}
                      {new Date(game.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {game.status === 'FINISHED'
                        ? `Result: ${game.result}`
                        : `Status: ${game.status}`}
                    </p>
                  </div>
                  <Link href={`/replay/${game.id}`}>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
