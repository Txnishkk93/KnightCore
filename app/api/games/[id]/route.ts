import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const game = await db.game.findFirst({
      where: {
        OR: [
          { id },
          { roomId: id },
        ],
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
        playerBlack: {
          select: {
            id: true,
            username: true,
            avatar: true,
            ratings: true,
          },
        },
        moveHistory: {
          orderBy: { timestamp: 'asc' },
        },
        messages: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        spectators: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    if (!game) {
      return NextResponse.json({ message: 'Game not found' }, { status: 404 });
    }

    return NextResponse.json(game);
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch game' },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { playerBlackId, status, result, winner, join } = await request.json();

    // Verify user is part of the game
    const game = await db.game.findFirst({
      where: {
        OR: [
          { id },
          { roomId: id },
        ],
      },
      include: {
        playerWhite: true,
        playerBlack: true,
      },
    });

    if (!game) {
      return NextResponse.json({ message: 'Game not found' }, { status: 404 });
    }

    if (game.playerWhiteId !== session.user.id && game.playerBlackId !== session.user.id) {
      if (!game.playerBlackId && game.status === 'WAITING_FOR_PLAYER' && join) {
        const updatedGame = await db.game.update({
          where: { id: game.id },
          data: {
            playerBlackId: session.user.id,
            status: 'ACTIVE',
            startedAt: new Date(),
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
            playerBlack: {
              select: {
                id: true,
                username: true,
                avatar: true,
                ratings: true,
              },
            },
          },
        });

        return NextResponse.json(updatedGame);
      }

      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    const updatedGame = await db.game.update({
      where: { id: game.id },
      data: {
        ...(playerBlackId && { playerBlackId }),
        ...(status && { status }),
        ...(result && { result }),
        ...(winner && { winner }),
        ...(status === 'ACTIVE' && !game.startedAt && { startedAt: new Date() }),
        ...(status === 'FINISHED' && !game.endedAt && { endedAt: new Date() }),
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
        playerBlack: {
          select: {
            id: true,
            username: true,
            avatar: true,
            ratings: true,
          },
        },
      },
    });

    return NextResponse.json(updatedGame);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update game';
    return NextResponse.json(
      { message },
      { status: 400 },
    );
  }
}
