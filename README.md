# ElectroNova

Portfolio site: static frontend (`public/`) + Vercel serverless API (`api/`) + Neon Postgres + Vercel Blob for images/videos.

```
public/            static site (index, project, adminpanel, css, js)
api/
  projects/        GET/POST  /api/projects      GET/PUT/DELETE /api/projects/:id
  auth/            login, logout, me  (signed httpOnly cookie)
  upload.js        token endpoint for direct browser -> Vercel Blob uploads
  sendMessage.js   contact form -> Telegram
lib/               db (Neon), auth, validation
db/schema.sql      run once in Neon SQL Editor
scripts/           one-time Supabase -> Neon data copy
```

## Setup
1. **Neon**: create a project, open *SQL Editor*, run `db/schema.sql`. Copy the **pooled** connection string.
2. **GitHub**: push this folder to the repo.
3. **Vercel**: *Add New -> Project*, import the repo (Framework: Other, no build command).
4. **Vercel -> Storage -> Create -> Blob** (public). Connect it to the project; `BLOB_READ_WRITE_TOKEN` is added automatically.
5. **Vercel -> Settings -> Environment Variables**: `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (see `.env.example`).
6. Redeploy. Admin panel: `/adminpanel/`.

## Local dev
```
npm install
npm i -g vercel && vercel link && vercel env pull .env.local
vercel dev
```

## Import old Supabase data (optional, once)
```
SUPABASE_URL=... SUPABASE_ANON_KEY=... DATABASE_URL=... npm run migrate:supabase
```
Old media keeps its Supabase Storage URLs; new uploads go to Vercel Blob.
