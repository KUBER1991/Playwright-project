import * as dotenv from 'dotenv';
import path from 'path';
import type { EnvConfig } from '../src/types';

// Load env files in priority order
dotenv.config({ path: path.resolve(process.cwd(), `.env.${process.env.ENV || 'dev'}`) });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (!value) throw new Error(`Missing required env variable: ${key}`);
  return value;
}

export const envConfig: EnvConfig = {
  baseUrl: requireEnv('BASE_URL', 'https://example.com'),
  apiBaseUrl: requireEnv('API_BASE_URL', 'https://api.example.com'),
  username: requireEnv('USERNAME', 'admin'),
  password: requireEnv('PASSWORD', 'admin123'),
  apiToken: requireEnv('API_TOKEN', ''),
  defaultTimeout: parseInt(process.env.DEFAULT_TIMEOUT ?? '60000', 10),
  apiTimeout: parseInt(process.env.API_TIMEOUT ?? '30000', 10),
};
