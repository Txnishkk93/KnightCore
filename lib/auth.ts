import bcrypt from 'bcryptjs';
import { db } from './db';

const SALT_ROUNDS = 10;

/**
 * Hash a password
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare a password with its hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Register a new user
 */
export async function registerUser(
  email: string,
  username: string,
  password: string,
) {
  // Check if user already exists
  const existingUser = await db.user.findFirst({
    where: {
      OR: [{ email }, { username }],
    },
  });

  if (existingUser) {
    throw new Error('User with this email or username already exists');
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const user = await db.user.create({
    data: {
      email,
      username,
      passwordHash,
      ratings: {
        create: {
          elo: 1200,
        },
      },
    },
    include: {
      ratings: true,
    },
  });

  return user;
}

/**
 * Authenticate user by credentials
 */
export async function authenticateUser(email: string, password: string) {
  const user = await db.user.findUnique({
    where: { email },
    include: {
      ratings: true,
    },
  });

  if (!user || !user.passwordHash) {
    return null;
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);

  if (!isPasswordValid) {
    return null;
  }

  return user;
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    include: {
      ratings: true,
    },
  });
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string) {
  return db.user.findUnique({
    where: { email },
    include: {
      ratings: true,
    },
  });
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  data: {
    username?: string;
    avatar?: string;
    bio?: string;
  },
) {
  return db.user.update({
    where: { id: userId },
    data,
    include: {
      ratings: true,
    },
  });
}

/**
 * Create or update OAuth user
 */
export async function findOrCreateOAuthUser(
  email: string,
  username: string,
  provider: string,
  providerId: string,
  avatar?: string,
) {
  // Try to find existing user
  let user = await db.user.findFirst({
    where: {
      OR: [
        { email },
        {
          AND: [{ oauth_provider: provider }, { oauth_id: providerId }],
        },
      ],
    },
    include: {
      ratings: true,
    },
  });

  // Create new user if not found
  if (!user) {
    user = await db.user.create({
      data: {
        email,
        username,
        avatar,
        oauth_provider: provider,
        oauth_id: providerId,
        emailVerified: new Date(),
        ratings: {
          create: {
            elo: 1200,
          },
        },
      },
      include: {
        ratings: true,
      },
    });
  } else {
    // Update OAuth info if not already set
    if (!user.oauth_provider) {
      user = await db.user.update({
        where: { id: user.id },
        data: {
          oauth_provider: provider,
          oauth_id: providerId,
          emailVerified: new Date(),
          avatar: avatar || user.avatar,
        },
        include: {
          ratings: true,
        },
      });
    }
  }

  return user;
}
