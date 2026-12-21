import "server-only";
import { Pool } from "pg";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export function getPool(): Pool {
  if (!globalForPg.pgPool) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    globalForPg.pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return globalForPg.pgPool;
}
