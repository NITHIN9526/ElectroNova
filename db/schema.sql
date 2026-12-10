-- Run once in Neon Console -> SQL Editor
CREATE TABLE IF NOT EXISTS projects (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text        NOT NULL,
  description text        NOT NULL,
  components  text        NOT NULL DEFAULT '',
  media       jsonb       NOT NULL DEFAULT '[]'::jsonb,   -- [{ "url": "...", "type": "image/png" }]
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS projects_created_at_idx ON projects (created_at DESC);
