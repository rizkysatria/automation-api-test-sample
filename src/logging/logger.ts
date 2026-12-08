import fs from 'fs';
import path from 'path';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const COLOR: Record<LogLevel, string> = {
  debug: '\x1b[36m', // cyan
  info: '\x1b[32m',  // green
  warn: '\x1b[33m',  // yellow
  error: '\x1b[31m', // red
};
const RESET = '\x1b[0m';

interface LoggerOptions {
  level?: LogLevel;
  logToFile?: boolean;
  logDir?: string;
  enabled?: boolean;
}

export class Logger {
  private readonly minLevel: number;
  private readonly logToFile: boolean;
  private readonly logPath?: string;
  private readonly enabled: boolean;

  constructor(options: LoggerOptions = {}) {
    const level = options.level ?? (process.env.LOG_LEVEL as LogLevel) ?? 'info';
    this.minLevel = LEVELS[level] ?? LEVELS.info;
    this.enabled = options.enabled ?? true;
    this.logToFile = options.logToFile ?? false;
    this.logPath = options.logDir ? path.resolve(options.logDir, 'api-test.log') : undefined;

    if (this.logToFile && this.logPath) {
      fs.mkdirSync(path.dirname(this.logPath), { recursive: true });
    }
  }

  private format(level: LogLevel, message: string, meta?: Record<string, any>): string {
    const ts = new Date().toISOString();
    const metaStr = meta ? ` | ${JSON.stringify(meta)}` : '';
    return `[${ts}] [${level.toUpperCase()}] ${message}${metaStr}`;
  }

  private write(level: LogLevel, message: string, meta?: Record<string, any>): void {
    if (!this.enabled || LEVELS[level] < this.minLevel) return;
    const line = this.format(level, message, meta);
    const out = LEVELS[level] >= LEVELS.warn ? process.stderr : process.stdout;
    out.write(`${COLOR[level]}${line}${RESET}\n`);
    if (this.logToFile && this.logPath) {
      fs.appendFileSync(this.logPath, this.format(level, message, meta) + '\n');
    }
  }

  debug(message: string, meta?: Record<string, any>): void {
    this.write('debug', message, meta);
  }

  info(message: string, meta?: Record<string, any>): void {
    this.write('info', message, meta);
  }

  warn(message: string, meta?: Record<string, any>): void {
    this.write('warn', message, meta);
  }

  error(message: string, meta?: Record<string, any>): void {
    this.write('error', message, meta);
  }
}

export const log = new Logger({
  level: (process.env.LOG_LEVEL as LogLevel) || 'info',
  logToFile: process.env.LOG_TO_FILE === 'true',
  logDir: process.env.LOG_DIR || 'logs',
});
