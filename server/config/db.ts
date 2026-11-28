import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

let pool: pg.Pool | null = null;
let tablesInitialized = false;

export function getDbPool(): pg.Pool | null {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  if (!pool) {
    try {
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });

      pool.on('error', (err) => {
        console.error('Unexpected error on idle PostgreSQL client', err);
      });

      // Lazy auto-initialize tables
      if (!tablesInitialized) {
        initializeSchema(pool).catch((err) => {
          console.warn('[PostgreSQL] Schema initialization notice:', err.message);
        });
      }
    } catch (err) {
      console.warn('PostgreSQL pool initialization failed, using in-memory store:', err);
      pool = null;
    }
  }

  return pool;
}

async function initializeSchema(p: pg.Pool) {
  try {
    const schemaPath = path.join(process.cwd(), 'server', 'db', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf-8');
      await p.query(sql);
      tablesInitialized = true;
      console.log('[PostgreSQL] Database schema verified and initialized successfully.');
    }
  } catch (err) {
    console.warn('[PostgreSQL] Schema setup warning:', (err as Error).message);
  }
}

export async function queryDb<T = any>(text: string, params?: any[]): Promise<T[]> {
  const p = getDbPool();
  if (!p) {
    throw new Error('DATABASE_URL is not configured');
  }
  const res = await p.query(text, params);
  return res.rows;
}

