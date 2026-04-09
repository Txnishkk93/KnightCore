import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // For now, we'll handle auth protection on the client side via useSession hooks
  // and redirect logic in pages. Middleware-level auth is complex with next-auth v5.
  // This middleware can be extended later for other purposes like logging, etc.
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/play/:path*',
    '/spectate/:path*',
    '/profile/:path*',
    '/leaderboard/:path*',
    '/replay/:path*',
  ],
};
