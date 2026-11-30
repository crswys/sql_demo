import { getDb } from '../db/connection';
import { seedDatabase } from '../db/seed';

export type SecurityMode = 'VULNERABLE' | 'SECURE';

export interface LastQueryTelemetry {
  endpoint: string;
  mode: SecurityMode;
  sql: string;
  rowCount: number;
  error?: string;
  timestamp: string;
}

let lastQuery: LastQueryTelemetry | null = null;

export function getSecurityMode(): SecurityMode {
  const db = getDb();
  const row = db
    .prepare<[string], { value: string }>(
      'SELECT value FROM app_config WHERE key = ?'
    )
    .get('sqli_mode');

  if (row?.value === 'SECURE') {
    return 'SECURE';
  }
  return 'VULNERABLE';
}

export function setSecurityMode(mode: SecurityMode): SecurityMode {
  const db = getDb();
  db.prepare(
    `INSERT INTO app_config (key, value) VALUES ('sqli_mode', ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(mode);
  return mode;
}

export function recordLastQuery(entry: Omit<LastQueryTelemetry, 'timestamp'>): void {
  lastQuery = {
    ...entry,
    timestamp: new Date().toISOString(),
  };
}

export function getLabStatus() {
  return {
    mode: getSecurityMode(),
    lastQuery,
  };
}

export function resetBankingDemoData(): void {
  const db = getDb();
  const currentMode = getSecurityMode();

  db.transaction(() => {
    db.prepare('DELETE FROM activity_logs').run();
    db.prepare('DELETE FROM lab_challenge_attempts').run();
    db.prepare('DELETE FROM lab_lesson_progress').run();
    db.prepare('DELETE FROM lab_sandbox_state').run();
    db.prepare('DELETE FROM transactions').run();
    db.prepare('DELETE FROM wallets').run();
    db.prepare('DELETE FROM users').run();
  })();

  seedDatabase();
  setSecurityMode(currentMode);
  lastQuery = null;
}
