import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

export type ApiType = 'rest' | 'graphql' | 'soap' | 'web';

export interface AuthConfig {
  type: 'none' | 'bearer' | 'basic' | 'apiKey';
  tokenEnv?: string;        // env var holding the bearer token / api key
  usernameEnv?: string;     // env var for basic auth username
  passwordEnv?: string;     // env var for basic auth password
  headerName?: string;      // header for apiKey auth (default: x-api-key)
}

export interface SystemConfig {
  name: string;
  type: ApiType;
  baseUrlEnv: string;       // env var holding the base URL
  baseUrl: string;          // resolved at load time
  defaultHeaders?: Record<string, string>;
  auth?: AuthConfig;
  graphqlPath?: string;     // default path for GraphQL POSTs (e.g. /graphql)
}

interface SystemsFile {
  [systemName: string]: Omit<SystemConfig, 'name' | 'baseUrl'>;
}

let cache: Record<string, SystemConfig> | undefined;

/** Loads test-data/systems.json once and resolves env-var placeholders. */
export function loadSystems(): Record<string, SystemConfig> {
  if (cache) return cache;
  const file = path.resolve(process.cwd(), 'test-data', 'systems.json');
  const raw: SystemsFile = JSON.parse(fs.readFileSync(file, 'utf-8'));
  cache = {};
  for (const [name, cfg] of Object.entries(raw)) {
    cache[name.toUpperCase()] = {
      ...cfg,
      name,
      baseUrl: process.env[cfg.baseUrlEnv] ?? ''
    };
  }
  return cache;
}

/** Returns the config for a system (case-insensitive) or throws a helpful error. */
export function getSystemConfig(name: string): SystemConfig {
  const systems = loadSystems();
  const cfg = systems[name.toUpperCase()];
  if (!cfg) {
    throw new Error(
      `Unknown system "${name}". Known systems: ${Object.keys(systems).join(', ')}. ` +
      `Add it to test-data/systems.json instead of hard-coding URLs.`
    );
  }
  if (!cfg.baseUrl) {
    throw new Error(
      `Base URL for system "${name}" is empty. Set env var ${cfg.baseUrlEnv} (see .env.example).`
    );
  }
  return cfg;
}

/** Builds auth headers for a system from its AuthConfig. */
export function buildAuthHeaders(cfg: SystemConfig): Record<string, string> {
  const auth = cfg.auth;
  if (!auth || auth.type === 'none') return {};
  switch (auth.type) {
    case 'bearer': {
      const token = auth.tokenEnv ? process.env[auth.tokenEnv] : undefined;
      return token ? { Authorization: `Bearer ${token}` } : {};
    }
    case 'apiKey': {
      const token = auth.tokenEnv ? process.env[auth.tokenEnv] : undefined;
      return token ? { [auth.headerName ?? 'x-api-key']: token } : {};
    }
    case 'basic': {
      const user = auth.usernameEnv ? process.env[auth.usernameEnv] ?? '' : '';
      const pass = auth.passwordEnv ? process.env[auth.passwordEnv] ?? '' : '';
      if (!user && !pass) return {};
      const encoded = Buffer.from(`${user}:${pass}`).toString('base64');
      return { Authorization: `Basic ${encoded}` };
    }
  }
}
