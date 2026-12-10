import { checkCredentials, startSession } from '../../lib/auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { email, password } = req.body || {};
    if (checkCredentials(email, password)) {
      startSession(res);
      return res.status(200).json({ ok: true });
    }
    await new Promise((r) => setTimeout(r, 700)); // slow down brute-force attempts
    return res.status(401).json({ error: 'Invalid email or password' });
  } catch (err) {
    console.error('login error:', err.message);
    return res.status(500).json({ error: 'Login is not configured on the server' });
  }
}
