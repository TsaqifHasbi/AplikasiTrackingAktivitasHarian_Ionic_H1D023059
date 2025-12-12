/**
 * Database Migrations
 * Definisi struktur tabel dan migrasi database
 */

export const DATABASE_NAME = 'daily_activity_tracker.db';

/**
 * Migration v1: Initial schema
 * Membuat tabel activities dan activity_logs
 */
export const MIGRATION_V1 = `
CREATE TABLE IF NOT EXISTS activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Lainnya',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  activity_id INTEGER NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  date TEXT NOT NULL,
  start_time TEXT,
  status TEXT DEFAULT 'completed',
  FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_date ON activity_logs(date);
CREATE INDEX IF NOT EXISTS idx_activity_logs_activity_id ON activity_logs(activity_id);
`;

/**
 * Array semua migrations
 */
export const ALL_MIGRATIONS = [
  {
    version: 1,
    statements: MIGRATION_V1
  }
];

/**
 * Get all migration statements as single string
 */
export const getMigrationSQL = (): string => {
  return ALL_MIGRATIONS.map(m => m.statements).join('\n');
};
