// backend/src/services/database.js
import pg from 'pg';
const { Pool } = pg;

let pool;

export async function connectDB() {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });
  await pool.query('SELECT 1');
  console.log('[DB] PostgreSQL connected');
}

export function getPool() {
  if (!pool) throw new Error('DB not connected');
  return pool;
}

export async function query(text, params) {
  const client = await pool.connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release();
  }
}
