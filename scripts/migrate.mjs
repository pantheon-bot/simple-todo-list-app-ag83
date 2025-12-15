import fs from 'fs';
import path from 'path';
import { createPool } from 'mysql2/promise';

const migrationsDir = path.join(process.cwd(), 'migrations');

async function ensureMigrationsTable(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS __migrations (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    )
  `);
}

async function getAppliedMigrations(pool) {
  const [rows] = await pool.query('SELECT name FROM __migrations');
  return new Set(rows.map((row) => row.name));
}

async function run() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Add it to your environment before running migrations.');
    process.exit(1);
  }

  if (!fs.existsSync(migrationsDir)) {
    console.error('No migrations directory found at', migrationsDir);
    process.exit(1);
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('No migration files found.');
    return;
  }

  const pool = createPool({
    uri: process.env.DATABASE_URL,
    ssl: {
      minVersion: 'TLSv1.2',
    },
    multipleStatements: true,
  });

  try {
    await ensureMigrationsTable(pool);
    const appliedMigrations = await getAppliedMigrations(pool);

    for (const file of files) {
      if (appliedMigrations.has(file)) {
        console.log(`Skipping ${file}, already applied.`);
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      console.log(`Applying ${file}...`);
      await pool.query(sql);
      await pool.execute('INSERT INTO __migrations (name) VALUES (?)', [file]);
      console.log(`Applied ${file}.`);
    }
  } finally {
    await pool.end();
  }
}

run().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
