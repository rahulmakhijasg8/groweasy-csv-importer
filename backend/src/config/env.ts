import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('*'),
  MAX_FILE_SIZE_MB: z.coerce.number().positive().default(5),
  AI_BATCH_SIZE: z.coerce.number().int().positive().default(15),
  GEMINI_API_KEY: z.string().min(1, 'GEMINI_API_KEY is required'),
  GEMINI_MODEL: z.string().min(1).default('gemini-2.5-flash'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.flatten().fieldErrors;
  process.stderr.write('Invalid environment configuration:\n');
  process.stderr.write(JSON.stringify(issues, null, 2) + '\n');
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;