import { eq } from "drizzle-orm";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { InsertUser, users } from "../drizzle/schema";

let _db: MySql2Database | null = null;
let _pool: mysql.Pool | null = null;
// Lazy configuration; connection errors are never replaced with pretend successful data.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    _pool = mysql.createPool(process.env.DATABASE_URL);
    _db = drizzle(_pool);
  }
  return _db;
}
export async function closeDb() {
  const pool = _pool;
  _pool = null;
  _db = null;
  if (pool) await pool.end();
}
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = {
    openId: user.openId,
    lastSignedIn: user.lastSignedIn ?? new Date(),
  };
  const updateSet: Record<string, unknown> = {
    lastSignedIn: values.lastSignedIn,
  };
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = values[field];
    }
  }
  // Login never grants or refreshes a role, even for OWNER_OPEN_ID. Initial accounts
  // default to user; administrator setup is an explicit configured-owner bootstrap.
  await db
    .insert(users)
    .values(values)
    .onDuplicateKeyUpdate({ set: updateSet });
}
export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return result[0];
}
