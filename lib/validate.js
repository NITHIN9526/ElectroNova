// Validate + normalise a project payload from the admin panel.
export function parseProject(body) {
  const b = body && typeof body === 'object' ? body : {};
  const title = String(b.title ?? '').trim();
  const description = String(b.description ?? '').trim();
  const components = String(b.components ?? '').trim();

  if (!title || title.length > 200) return { error: 'Title is required (max 200 characters)' };
  if (!description || description.length > 20000) return { error: 'Description is required (max 20000 characters)' };
  if (components.length > 5000) return { error: 'Components too long (max 5000 characters)' };

  const media = Array.isArray(b.media) ? b.media : [];
  if (media.length > 30) return { error: 'Too many media files (max 30)' };
  const cleanMedia = [];
  for (const m of media) {
    const url = String(m?.url ?? '');
    if (!/^https:\/\//i.test(url) || url.length > 2000) return { error: 'Invalid media URL' };
    cleanMedia.push({ url, type: String(m?.type ?? '').slice(0, 100) });
  }

  let created_at = null;
  if (b.created_at) {
    const d = new Date(b.created_at);
    if (Number.isNaN(d.getTime())) return { error: 'Invalid date' };
    created_at = d.toISOString();
  }

  return { value: { title, description, components, media: cleanMedia, created_at } };
}

export const isUuid = (v) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v));
