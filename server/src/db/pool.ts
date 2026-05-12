import initSqlJs, { type Database } from 'sql.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

let db: Database;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, '..', '..', 'data', 'moviefinder.db');

export async function initDb(): Promise<void> {
  const SQL = await initSqlJs();

  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    mkdirSync(dirname(DB_PATH), { recursive: true });
    db = new SQL.Database();
  }

  // Auto-migrate
  migrate(db);
  saveDb();
}

function migrate(db: Database) {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    douban_id TEXT UNIQUE NOT NULL,
    title_cn TEXT NOT NULL,
    title_en TEXT,
    year INTEGER,
    rating REAL,
    rating_count INTEGER,
    country TEXT,
    genre TEXT,
    duration INTEGER,
    summary TEXT,
    poster_url TEXT,
    scraped_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS persons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    douban_id TEXT UNIQUE NOT NULL,
    name_cn TEXT NOT NULL,
    name_en TEXT,
    avatar_url TEXT,
    role TEXT,
    scraped_at TEXT DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS movie_persons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    movie_id INTEGER REFERENCES movies(id) ON DELETE CASCADE,
    person_id INTEGER REFERENCES persons(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    character_name TEXT,
    UNIQUE(movie_id, person_id, role)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    movie_id INTEGER REFERENCES movies(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, movie_id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS search_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    mode TEXT NOT NULL,
    movie_id INTEGER REFERENCES movies(id),
    created_at TEXT DEFAULT (datetime('now'))
  )`);
}

function saveDb() {
  const data = db.export();
  const buffer = Buffer.from(data);
  writeFileSync(DB_PATH, buffer);
}

function convertQuery(sql: string): string {
  return sql.replace(/\$\d+/g, '?');
}

function rowsToObjects(columns: string[], rows: any[][]): Record<string, any>[] {
  return rows.map((row) => {
    const obj: Record<string, any> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });
}

export const pool = {
  async query(sql: string, params: any[] = []): Promise<{ rows: any[]; rowCount?: number }> {
    const converted = convertQuery(sql);
    const normalizedSql = converted.trim().toUpperCase();

    try {
      // Handle INSERT/UPDATE/DELETE with possible RETURNING
      if (normalizedSql.startsWith('SELECT') || normalizedSql.startsWith('WITH') || normalizedSql.startsWith('PRAGMA')) {
        const stmt = db.prepare(converted);
        if (params.length > 0) stmt.bind(params);
        const rows: any[] = [];
        while (stmt.step()) {
          const row = stmt.getAsObject();
          rows.push(row);
        }
        stmt.free();
        return { rows };
      }

      // For INSERT, try to extract RETURNING clause
      const returningMatch = sql.match(/RETURNING\s+(.+)$/i);
      if (returningMatch) {
        // SQLite doesn't support RETURNING, simulate it
        const returningCols = returningMatch[1].trim();
        const cleanSql = sql.replace(/\s+RETURNING\s+.+$/i, '');
        const convertedClean = convertQuery(cleanSql);
        db.run(convertedClean, params);
        // Get last inserted row id
        const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
        const lastId = lastIdResult.length > 0 ? lastIdResult[0].values[0][0] as number : 0;
        // Query back the inserted row with only requested columns
        const tableMatch = cleanSql.match(/INSERT\s+INTO\s+(\w+)/i);
        if (tableMatch && lastId) {
          const colList = returningCols === '*' ? '*' : returningCols.replace(/\s+/g, ' ').trim();
          const result = db.exec(`SELECT ${colList} FROM ${tableMatch[1]} WHERE id = ?`, [lastId]);
          if (result.length > 0) {
            const objects = rowsToObjects(result[0].columns, result[0].values);
            saveDb();
            return { rows: objects };
          }
        }
        saveDb();
        return { rows: [] };
      }

      db.run(converted, params);
      saveDb();
      return { rows: [], rowCount: db.getRowsModified() };
    } catch (err) {
      console.error('DB query error:', err, 'SQL:', sql, 'Params:', params);
      throw err;
    }
  },
};
