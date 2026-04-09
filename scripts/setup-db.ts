#!/usr/bin/env ts-node
/**
 * Database setup script for KnightCore
 * Runs Prisma migrations and seeds initial data
 */

import { execSync } from 'child_process';
import path from 'path';

const projectRoot = path.resolve(__dirname, '..');

console.log('🚀 Starting KnightCore database setup...\n');

try {
  // Step 1: Generate Prisma Client
  console.log('📦 Generating Prisma Client...');
  execSync('npx prisma generate', {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  console.log('✅ Prisma Client generated\n');

  // Step 2: Run migrations
  console.log('🔄 Running database migrations...');
  execSync('npx prisma migrate deploy', {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  console.log('✅ Database migrations completed\n');

  console.log('✨ Database setup completed successfully!');
  console.log('💡 Next steps:');
  console.log('   1. Start the development server: npm run dev');
  console.log('   2. Create your first user account');
  console.log('   3. Start playing chess!\n');

  process.exit(0);
} catch (error) {
  console.error('❌ Database setup failed:', error);
  process.exit(1);
}
