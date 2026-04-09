import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    const ratings = await db.rating.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: { elo: 'desc' },
      skip: offset,
      take: limit,
    });

    const total = await db.rating.count();

    // Add rank to each entry
    const leaderboard = ratings.map((rating, index) => ({
      rank: offset + index + 1,
      ...rating,
    }));

    return NextResponse.json({
      leaderboard,
      total,
      offset,
      limit,
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch leaderboard' },
      { status: 500 },
    );
  }
}
