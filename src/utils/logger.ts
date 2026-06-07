// ─────────────────────────────────────────────────────────────────────────────
// Simple structured logger for test framework
// ─────────────────────────────────────────────────────────────────────────────

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'STEP';

const COLORS: Record<LogLevel, string> = {
  INFO:  '\x1b[36m',  // cyan
  WARN:  '\x1b[33m',  // yellow
  ERROR: '\x1b[31m',  // red
  DEBUG: '\x1b[35m',  // magenta
  STEP:  '\x1b[32m',  // green
};
const RESET = '\x1b[0m';

function log(level: LogLevel, message: string, data?: unknown): void {
  const ts = new Date().toISOString();
  const color = COLORS[level];
  const prefix = `${color}[${ts}] [${level}]${RESET}`;
  if (data !== undefined) {
    console.log(`${prefix} ${message}`, data);
  } else {
    console.log(`${prefix} ${message}`);
  }
}

export const Logger = {
  info:  (msg: string, data?: unknown) => log('INFO',  msg, data),
  warn:  (msg: string, data?: unknown) => log('WARN',  msg, data),
  error: (msg: string, data?: unknown) => log('ERROR', msg, data),
  debug: (msg: string, data?: unknown) => log('DEBUG', msg, data),
  step:  (msg: string, data?: unknown) => log('STEP',  msg, data),
};
