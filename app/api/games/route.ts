import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const gameType = searchParams.get('gameType');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = {};
    if (status) where.status = status;
    if (gameType) where.gameType = gameType;

    const games = await db.game.findMany({
      where,
      include: {
        playerWhite: {
          select: {
            id: true,
            username: true,
            avatar: true,
            ratings: true,
          },
        },
        playerBlack: {
          select: {
            id: true,
            username: true,
            avatar: true,
            ratings: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
    });

    const total = await db.game.count({ where });

    return NextResponse.json({ games, total, offset, limit });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch games' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { gameType, timeControl, difficulty, roomId } = await request.json();

    const isAI = gameType === 'AI';
    const game = await db.game.create({
      data: {
        playerWhiteId: session.user.id,
        gameType: gameType || 'MULTIPLAYER',
        timeControl: timeControl || 'RAPID',
        difficulty: difficulty || 'MEDIUM',
        roomId: roomId?.trim() || undefined,
        status: isAI ? 'ACTIVE' : 'WAITING_FOR_PLAYER',
        startedAt: isAI ? new Date() : undefined,
      },
      include: {
        playerWhite: {
          select: {
            id: true,
            username: true,
            avatar: true,
            ratings: true,
          },
        },
      },
    });

    return NextResponse.json(game, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create game';
    return NextResponse.json(
      { message },
      { status: 400 },
    );
  }
}
