import { sql } from '../../lib/db.js';
import { requireAdmin } from '../../lib/auth.js';
import { parseProject } from '../../lib/validate.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const rows = await sql`SELECT * FROM projects ORDER BY created_at DESC`;
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      if (!requireAdmin(req, res)) return;
      const { value, error } = parseProject(req.body);
      if (error) return res.status(400).json({ error });
      const [row] = await sql`
        INSERT INTO projects (title, description, components, media, created_at)
        VALUES (${value.title}, ${value.description}, ${value.components},
                ${JSON.stringify(value.media)}::jsonb,
                COALESCE(${value.created_at}::timestamptz, now()))
        RETURNING *`;
      return res.status(201).json(row);
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('projects error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}
