import 'server-only';
import { z } from 'zod';

const envSchema = z.object({
  API_URL: z.url(),
});

let cached: z.infer<typeof envSchema> | undefined;

export function getEnv() {
  cached ??= envSchema.parse(process.env);
  return cached;
}
