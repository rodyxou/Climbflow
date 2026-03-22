-- Přidání sloupce pro detailní postup na jednotlivých horách (JSONB formát)
ALTER TABLE public.user_progress
ADD COLUMN IF NOT EXISTS mountain_progress JSONB DEFAULT '{}';

-- Nastavení výchozí hodnoty pro existující záznamy bez postupu
UPDATE public.user_progress
SET mountain_progress = '{}'
WHERE mountain_progress IS NULL;
