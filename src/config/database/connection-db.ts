import dotenv from "dotenv";
import { createPool, Pool } from "mysql2/promise";

dotenv.config();

const parsedPort = Number(process.env.MYSQLDB_PORT ?? 3306);

export const dbPool: Pool = createPool({
  host: process.env.MYSQLDB_HOST ?? "127.0.0.1",
  port: Number.isNaN(parsedPort) ? 3306 : parsedPort,
  user: process.env.MYSQLDB_USER ?? "root",
  password: process.env.MYSQLDB_PASSWORD ?? "",
  database: process.env.MYSQLDB_DATABASE ?? "wefit",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function checkDatabaseConnection(): Promise<void> {
  const connection = await dbPool.getConnection();

  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}
