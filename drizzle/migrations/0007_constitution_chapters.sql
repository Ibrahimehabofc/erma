ALTER TABLE public.constitution_articles
  ADD COLUMN chapter text NOT NULL DEFAULT '',
  ADD COLUMN kind text NOT NULL DEFAULT 'article' CHECK (kind IN ('article', 'preamble', 'closing'));