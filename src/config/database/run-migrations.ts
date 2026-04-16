import fs from "node:fs/promises";
import path from "node:path";
import { RowDataPacket } from "mysql2";
import { dbPool } from "./connection-db";

/**
 * Runner de migrations SQL.
 *
 * Regras principais:
 * - Executa arquivos `.sql` em ordem alfabética (`001_...`, `002_...`).
 * - Registra migrations aplicadas na tabela `migrations`.
 * - Não reaplica migrations já registradas (idempotente).
 * - Interrompe imediatamente em caso de erro (fail-fast).
 */
type MigrationRow = RowDataPacket & {
  filename: string;
};

const migrationsDirectory = path.resolve(__dirname, "migrations");

/**
 * Garante a existência da tabela de controle das migrations aplicadas.
 */
async function ensureMigrationsTable(): Promise<void> {
  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

/**
 * Lista e ordena os arquivos `.sql` da pasta de migrations.
 * Lança erro quando não há migrations para evitar falso positivo na pipeline.
 */
async function listMigrationFiles(): Promise<string[]> {
  const directoryEntries = await fs.readdir(migrationsDirectory, {
    withFileTypes: true,
  });

  const migrationFiles = directoryEntries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  if (migrationFiles.length === 0) {
    throw new Error(
      `Nenhum arquivo .sql encontrado em ${migrationsDirectory}`
    );
  }

  return migrationFiles;
}

/**
 * Busca o histórico de migrations já aplicadas no banco.
 */
async function listAppliedMigrations(): Promise<Set<string>> {
  const [rows] = await dbPool.query<MigrationRow[]>(
    "SELECT filename FROM migrations"
  );

  return new Set(rows.map((row) => row.filename));
}

/**
 * Executa somente migrations pendentes e registra cada aplicação.
 */
async function runMigrations(): Promise<void> {
  await ensureMigrationsTable();

  const files = await listMigrationFiles();
  const appliedMigrations = await listAppliedMigrations();

  for (const file of files) {
    if (appliedMigrations.has(file)) {
      console.log(`[SKIPPED] ${file}`);
      continue;
    }

    const filePath = path.join(migrationsDirectory, file);
    const sql = await fs.readFile(filePath, "utf-8");

    if (!sql.trim()) {
      throw new Error(`Arquivo de migration vazio: ${file}`);
    }

    // Primeiro executa o SQL; só depois marca como aplicada.
    console.log(`[RUNNING] ${file}`);
    await dbPool.query(sql);
    await dbPool.execute("INSERT INTO migrations (filename) VALUES (?)", [file]);
    console.log(`[APPLIED] ${file}`);
  }
}

/**
 * Ponto de entrada do script CLI:
 * - executa as migrations
 * - define código de saída em caso de falha
 * - sempre encerra o pool de conexões
 */
async function bootstrapMigrations(): Promise<void> {
  try {
    await runMigrations();
    console.log("Migrations finalizadas com sucesso.");
  } catch (error: unknown) {
    console.error("Falha ao executar migrations:", error);
    process.exitCode = 1;
  } finally {
    await dbPool.end();
  }
}

void bootstrapMigrations();
