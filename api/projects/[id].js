import { sql } from '../../lib/db.js';
import { requireAdmin } from '../../lib/auth.js';
import { parseProject, isUuid } from '../../lib/validate.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { id } = req.query;
  if (!isUuid(id)) return res.status(404).json({ error: 'Not found' });

  try {
    if (req.method === 'GET') {
      const [row] = await sql`SELECT * FROM projects WHERE id = ${id}`;
      return row ? res.status(200).json(row) : res.status(404).json({ error: 'Not found' });
    }

    if (req.method === 'PUT') {
      if (!requireAdmin(req, res)) return;
      const { value, error } = parseProject(req.body);
      if (error) return res.status(400).json({ error });
      const [row] = await sql`
        UPDATE projects SET
          title = ${value.title},
          description = ${value.description},
          components = ${value.components},
          media = ${JSON.stringify(value.media)}::jsonb,
          created_at = COALESCE(${value.created_at}::timestamptz, created_at)
        WHERE id = ${id}
        RETURNING *`;
      return row ? res.status(200).json(row) : res.status(404).json({ error: 'Not found' });
    }

    if (req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const rows = await sql`DELETE FROM projects WHERE id = ${id} RETURNING id`;
      return rows.length ? res.status(200).json({ ok: true }) : res.status(404).json({ error: 'Not found' });
    }

    res.setHeader('Allow', 'GET, PUT, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('project error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}
