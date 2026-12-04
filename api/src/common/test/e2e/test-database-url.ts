import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The e2e suites wipe the tables they use, so they run on their own database:
 * `DATABASE_URL_TEST`, or the development URL with `_test` added to the database name.
 */
export function testDatabaseUrl(): string {
  const envFile = join(__dirname, '../../../../.env');
  if (!process.env.DATABASE_URL && existsSync(envFile))
    process.loadEnvFile(envFile);

  if (process.env.DATABASE_URL_TEST) return process.env.DATABASE_URL_TEST;

  const base = process.env.DATABASE_URL;
  if (!base)
    throw new Error(
      'Defina DATABASE_URL (ou DATABASE_URL_TEST) para os testes e2e.',
    );

  const url = new URL(base);
  const database = url.pathname.slice(1);
  url.pathname = `/${database.endsWith('_test') ? database : `${database}_test`}`;
  return url.toString();
}
