import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import fs from 'fs';
import * as schema from './schema.ts';

// Add global connection pool caching to persist across hot-reloads
declare global {
  var _postgresPool: pg.Pool | undefined;
}

// Resolve SQL Host across dev container and Cloud Run production paths
export const resolveSqlHost = (): string | undefined => {
  const envHost = process.env.SQL_HOST;
  if (!envHost) return undefined;

  // If specified host path exists directly, use it
  if (fs.existsSync(envHost)) return envHost;

  // In Cloud Run production, Cloud SQL sockets are mounted at /cloudsql/<instance> instead of /app/cloudsql/<instance>
  if (envHost.startsWith('/app/cloudsql/')) {
    const cloudRunSocketPath = envHost.replace('/app/cloudsql/', '/cloudsql/');
    if (fs.existsSync(cloudRunSocketPath)) {
      return cloudRunSocketPath;
    }
  }

  // Fallback: check if /cloudsql directory has any socket available
  if (fs.existsSync('/cloudsql')) {
    try {
      const files = fs.readdirSync('/cloudsql');
      if (files.length > 0) {
        return `/cloudsql/${files[0]}`;
      }
    } catch {
      // Ignore directory read errors
    }
  }

  return envHost;
};

// Function to create or retrieve the connection pool.
export const createPool = () => {
  if (!global._postgresPool) {
    const resolvedHost = resolveSqlHost();
    global._postgresPool = new pg.Pool({
      host: resolvedHost,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      max: 10,
      connectionTimeoutMillis: 5000,
    });

    // Prevent unhandled pool-level errors from crashing the application
    global._postgresPool.on('error', (err) => {
      console.warn('PostgreSQL pool connection notice:', err?.message || err);
    });
  }
  return global._postgresPool;
};

// Create or retrieve the pool instance.
const pool = createPool();

// Initialize Drizzle with the pool and schema.
export const db = drizzle(pool, { schema });
