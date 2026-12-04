import { testDatabaseUrl } from './test-database-url';

// Runs before each suite, ahead of ConfigModule, which never overrides a variable already set.
process.env.DATABASE_URL = testDatabaseUrl();
