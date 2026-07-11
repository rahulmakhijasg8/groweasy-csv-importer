type Level = 'info' | 'warn' | 'error' | 'debug';

function emit(level: Level, message: string, meta?: unknown): void {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] ${level.toUpperCase()} ${message}`;
  if (meta !== undefined) console[level === 'debug' ? 'log' : level](prefix, meta);
  else console[level === 'debug' ? 'log' : level](prefix);
}

export const logger = {
  info:  (message: string, meta?: unknown) => emit('info', message, meta),
  warn:  (message: string, meta?: unknown) => emit('warn', message, meta),
  error: (message: string, meta?: unknown) => emit('error', message, meta),
  debug: (message: string, meta?: unknown) => emit('debug', message, meta),
};