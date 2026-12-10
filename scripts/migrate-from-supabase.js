// One-time: copy rows from your old Supabase `projects` table into Neon.
//   SUPABASE_URL=... SUPABASE_ANON_KEY=... DATABASE_URL=... node scripts/migrate-from-supabase.js
// Media files keep their existing Supabase Storage URLs (they keep working while that
// Supabase project exists). Keeps the original id when it is a UUID.
import { neon } from '@neondatabase/serverless';
import { isUuid } from '../lib/validate.js';

const { SUPABASE_URL, SUPABASE_ANON_KEY, DATABASE_URL } = process.env;
if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !DATABASE_URL) {
  console.error('Set SUPABASE_URL, SUPABASE_ANON_KEY and DATABASE_URL first.');
  process.exit(1);
}

const sql = neon(DATABASE_URL);
const res = await fetch(`${SUPABASE_URL}/rest/v1/projects?select=*&order=created_at.asc`, {
  headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
});
if (!res.ok) throw new Error(`Supabase returned ${res.status}: ${await res.text()}`);
const rows = await res.json();
console.log(`Found ${rows.length} projects in Supabase`);

let n = 0;
for (const r of rows) {
  // Older rows may only have media_url/media_type instead of the media array.
  const media = Array.isArray(r.media) && r.media.length
    ? r.media
    : r.media_url ? [{ url: r.media_url, type: r.media_type || '' }] : [];
  const id = isUuid(r.id) ? r.id : null;
  await sql`
    INSERT INTO projects (id, title, description, components, media, created_at)
    VALUES (COALESCE(${id}::uuid, gen_random_uuid()), ${r.title}, ${r.description || ''},
            ${r.components || ''}, ${JSON.stringify(media)}::jsonb,
            COALESCE(${r.created_at}::timestamptz, now()))
    ON CONFLICT (id) DO NOTHING`;
  n++;
}
console.log(`Done. Inserted/kept ${n} projects.`);
