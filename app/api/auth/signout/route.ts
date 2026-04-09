import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const response = NextResponse.json(
      { message: 'Signed out successfully' },
      { status: 200 }
    );

    // Clear NextAuth cookies
    response.cookies.set('next-auth.session-token', '', {
      maxAge: 0,
      path: '/',
    });

    response.cookies.set('__Secure-next-auth.session-token', '', {
      maxAge: 0,
      path: '/',
      secure: true,
      httpOnly: true,
    });

    response.cookies.set('next-auth.csrf-token', '', {
      maxAge: 0,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Signout error:', error);
    return NextResponse.json(
      { error: 'Failed to sign out' },
      { status: 500 }
    );
  }
}
