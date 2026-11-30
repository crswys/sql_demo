import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance: Database.Database | null = null;

export function getDbDir(): string {
  if (process.env.DB_DIR) {
    return path.resolve(process.env.DB_DIR);
  }
  if (process.env.RENDER === 'true') {
    return '/tmp/novatrust-data';
  }
  const configured = '../data';
  return path.resolve(__dirname, '../../', configured);
}

function resolveSchemaPath(): string {
  const localPath = path.join(__dirname, 'schema.sql');
  if (fs.existsSync(localPath)) {
    return localPath;
  }
  const repoPath = path.resolve(process.cwd(), 'backend/src/db/schema.sql');
  if (fs.existsSync(repoPath)) {
    return repoPath;
  }
  return path.resolve(__dirname, '../../src/db/schema.sql');
}

function initializeSchema(db: Database.Database): void {
  const schemaPath = resolveSchemaPath();
  const rawSchema = fs.readFileSync(schemaPath, 'utf-8');
  const cleanedLines = rawSchema
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  const statements = cleanedLines
    .split(';')
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0);

  for (const statement of statements) {
    // Static schema DDL initialization from trusted schema.sql only
    db.prepare(statement).run();
  }
}

export function getDb(): Database.Database {
  if (dbInstance) {
    return dbInstance;
  }

  const dbDir = getDbDir();
  fs.mkdirSync(dbDir, { recursive: true });

  const dbPath = path.join(dbDir, 'banking_lab.db');
  console.log('[NovaTrust DB] Opening SQLite database at:', dbPath);
  const db = new Database(dbPath);
  try {
    db.pragma('journal_mode = DELETE');
  } catch (err) {
    console.warn('[NovaTrust DB] Journal mode warning:', err);
  }
  db.pragma('foreign_keys = ON');

  initializeSchema(db);
  dbInstance = db;
  return dbInstance;
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
