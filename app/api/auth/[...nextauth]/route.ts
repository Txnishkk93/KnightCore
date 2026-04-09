import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GitHubProvider from 'next-auth/providers/github';
import GoogleProvider from 'next-auth/providers/google';
import { authenticateUser, findOrCreateOAuthUser } from '@/lib/auth';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Invalid credentials');
        }

        const user = await authenticateUser(credentials.email, credentials.password);

        if (!user) {
          throw new Error('Invalid email or password');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.username,
          image: user.avatar,
        };
      },
    }),

    GitHubProvider({
      clientId: process.env.GITHUB_ID || '',
      clientSecret: process.env.GITHUB_SECRET || '',
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],

  pages: {
    signIn: '/auth/login',
    signUp: '/auth/register',
  },

  callbacks: {
    async signIn(params: any) {
      const { user, account, profile } = params;
      if (account?.provider === 'credentials') {
        return true;
      }

      if (account?.provider === 'github' && profile) {
        const dbUser = await findOrCreateOAuthUser(
          user.email || '',
          profile.login || user.name || 'user',
          'github',
          profile.id?.toString() || '',
          profile.avatar_url,
        );
        user.id = dbUser.id;
        return true;
      }

      if (account?.provider === 'google' && profile) {
        const dbUser = await findOrCreateOAuthUser(
          user.email || '',
          profile.name?.replace(/\s+/g, '_').toLowerCase() || 'user',
          'google',
          profile.sub || '',
          profile.picture,
        );
        user.id = dbUser.id;
        return true;
      }

      return false;
    },

    async jwt(params: any) {
      const { token, user } = params;
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
      }
      return token;
    },

    async session(params: any) {
      const { session, token } = params;
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email;
        session.user.name = token.name;
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
