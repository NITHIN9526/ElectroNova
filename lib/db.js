import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set');
}

// Tagged-template client: sql`SELECT * FROM projects WHERE id = ${id}`
// Values are sent as bound parameters, so this is safe from SQL injection.
export const sql = neon(process.env.DATABASE_URL || '');
