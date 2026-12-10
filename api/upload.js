import { handleUpload } from '@vercel/blob/client';
import { isAdmin } from '../lib/auth.js';

// Issues short-lived upload tokens so the admin's browser can upload images/videos
// directly to Vercel Blob (serverless request bodies are capped at 4.5 MB).
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const json = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async () => {
        if (!isAdmin(req)) throw new Error('Unauthorized');
        return {
          allowedContentTypes: ['image/*', 'video/*'],
          maximumSizeInBytes: 200 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(json);
  } catch (err) {
    console.error('upload error:', err.message);
    return res.status(400).json({ error: err.message });
  }
}
