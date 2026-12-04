import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { testDatabaseUrl } from './test-database-url';

/** Creates the test database if needed and brings it up to date with the migrations. */
export default function globalSetup() {
  execSync('npx prisma migrate deploy', {
    cwd: join(__dirname, '../../../..'),
    env: { ...process.env, DATABASE_URL: testDatabaseUrl() },
    stdio: 'ignore',
  });
}
