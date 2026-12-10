import { isAdmin } from '../../lib/auth.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  return isAdmin(req) ? res.status(200).json({ ok: true }) : res.status(401).json({ error: 'Unauthorized' });
}
