import Database from "better-sqlite3";
import path from "path";

const db = new Database("database.sqlite");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    auth_id TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'USER'
  );
`);

// Migration: Check if 'password' column exists and rename it to 'auth_id'
try {
  const tableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
  const hasPassword = tableInfo.some(col => col.name === 'password');
  const hasAuthId = tableInfo.some(col => col.name === 'auth_id');

  if (hasPassword && !hasAuthId) {
    db.exec("ALTER TABLE users RENAME COLUMN password TO auth_id");
    console.log("Migrated 'password' column to 'auth_id'");
  }
} catch (err) {
  console.error("Migration error:", err);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER NOT NULL,
    receiver_id INTEGER, -- NULL for group messages if we use a separate field or convention
    group_id TEXT, -- For group chats
    content TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'PRIVATE', -- PRIVATE or GROUP
    status TEXT NOT NULL DEFAULT 'SENT', -- SENT, DELIVERED, READ
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id)
  );

  CREATE INDEX IF NOT EXISTS idx_messages_history ON messages(sender_id, receiver_id, timestamp);
  CREATE INDEX IF NOT EXISTS idx_messages_group ON messages(group_id, timestamp);
`);

export default db;
