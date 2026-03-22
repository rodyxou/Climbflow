-- Tabulka pro plánované aktivity v kalendáři
CREATE TABLE IF NOT EXISTS planned_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_id TEXT NOT NULL,
  planned_date TIMESTAMPTZ NOT NULL,
  planned_duration INTEGER NOT NULL,
  notes TEXT,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexy pro rychlé vyhledávání podle uživatele a data
CREATE INDEX idx_planned_activities_user_id ON planned_activities(user_id);
CREATE INDEX idx_planned_activities_planned_date ON planned_activities(planned_date);

-- Zapnutí Row Level Security - každý uživatel vidí/mění jen své aktivity
ALTER TABLE planned_activities ENABLE ROW LEVEL SECURITY;

-- RLS politiky: uživatel může číst, vytvářet, měnit a mazat pouze své plánované aktivity
CREATE POLICY "Users can view their own planned activities"
  ON planned_activities FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own planned activities"
  ON planned_activities FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own planned activities"
  ON planned_activities FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own planned activities"
  ON planned_activities FOR DELETE
  USING (auth.uid() = user_id);

-- Funkce a trigger pro automatickou aktualizaci updated_at při změně záznamu
CREATE OR REPLACE FUNCTION update_planned_activities_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_planned_activities_updated_at
  BEFORE UPDATE ON planned_activities
  FOR EACH ROW
  EXECUTE FUNCTION update_planned_activities_updated_at();
