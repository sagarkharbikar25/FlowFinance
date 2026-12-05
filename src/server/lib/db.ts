import { Pool, type QueryResultRow } from "pg";
import { AppError } from "./errors";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

function getPool(): Pool {
  if (!globalForPg.pgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new AppError(
        500,
        "MISCONFIGURED_ENV",
        "Missing environment variable: DATABASE_URL"
      );
    }
    const isRemoteSsl =
      connectionString.includes("supabase") ||
      connectionString.includes("sslmode=require");
    globalForPg.pgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      ...(isRemoteSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });
  }
  return globalForPg.pgPool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  try {
    const res = await getPool().query<T>(text, params);
    return res.rows;
  } catch (err) {
    if (err instanceof AppError) throw err;
    console.error("[DB_ERROR]", err);
    throw new AppError(500, "DB_ERROR", "Database query failed");
  }
}
