// Contact form -> Telegram. The bot token stays in Vercel env vars.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { name, email, message, timestamp } = req.body || {};
  const BOT = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!BOT || !CHAT_ID) {
    return res.status(500).json({ ok: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in environment' });
  }

  const clip = (v, n) => String(v ?? '').slice(0, n);
  const text = `🔌 *New Comms Telemetry Received!*\n\n` +
               `⏱️ *Timestamp:* \`${clip(timestamp, 40) || new Date().toISOString()}\`\n\n` +
               `👤 *Sender Name:* \`${clip(name, 100) || 'anonymous'}\`\n` +
               `✉️ *Routing Addr:* \`${clip(email, 200) || 'n/a'}\`\n\n` +
               `📝 *Payload Message:*\n"${clip(message, 2000)}"`;

  try {
    const resp = await fetch(`https://api.telegram.org/bot${BOT}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text, parse_mode: 'Markdown' }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      console.error('Telegram error:', data);
      return res.status(502).json({ ok: false, error: data.description || 'Telegram request failed' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Telegram proxy error:', err.message);
    return res.status(500).json({ ok: false, error: 'Request failed' });
  }
}
