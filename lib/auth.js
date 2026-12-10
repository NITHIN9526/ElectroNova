import crypto from 'node:crypto';

const COOKIE = 'en_session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const b64 = (buf) => Buffer.from(buf).toString('base64url');

function hmac(data) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(data).digest('base64url');
}

// Constant-time string compare (hash first so lengths always match).
export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function checkCredentials(email, password) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !SESSION_SECRET || SESSION_SECRET.length < 16) {
    throw new Error('Auth env vars are not configured');
  }
  // Evaluate both so timing doesn't reveal which one was wrong.
  const okEmail = safeEqual(String(email || '').trim().toLowerCase(), ADMIN_EMAIL.trim().toLowerCase());
  const okPass = safeEqual(password || '', ADMIN_PASSWORD);
  return okEmail && okPass;
}

function cookieFlags(maxAge) {
  const secure = process.env.VERCEL ? '; Secure' : '';
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

export function startSession(res) {
  const payload = b64(JSON.stringify({ admin: true, exp: Date.now() + MAX_AGE * 1000 }));
  res.setHeader('Set-Cookie', `${COOKIE}=${payload}.${hmac(payload)}; ${cookieFlags(MAX_AGE)}`);
}

export function endSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; ${cookieFlags(0)}`);
}

export function isAdmin(req) {
  try {
    if (!process.env.SESSION_SECRET) return false;
    const raw = (req.headers.cookie || '')
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(COOKIE + '='));
    if (!raw) return false;
    const token = raw.slice(COOKIE.length + 1);
    const [payload, sig] = token.split('.');
    if (!payload || !sig || !safeEqual(sig, hmac(payload))) return false;
    const { admin, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return admin === true && exp > Date.now();
  } catch {
    return false;
  }
}

// Use at the top of protected handlers: if (!requireAdmin(req, res)) return;
export function requireAdmin(req, res) {
  if (isAdmin(req)) return true;
  res.status(401).json({ error: 'Unauthorized' });
  return false;
}
