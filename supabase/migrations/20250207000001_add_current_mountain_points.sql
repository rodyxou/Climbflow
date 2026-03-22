-- Přidání sloupce pro body na aktuální hoře
ALTER TABLE public.user_progress
ADD COLUMN IF NOT EXISTS current_mountain_points INTEGER DEFAULT 0;

-- Nastavení výchozí hodnoty 0 pro existující záznamy bez bodů
UPDATE public.user_progress
SET current_mountain_points = 0
WHERE current_mountain_points IS NULL;
