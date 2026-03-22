-- Veřejná RLS politika umožňující čtení user_progress pro žebříček všem uživatelům
CREATE POLICY "Anyone can view user_progress for leaderboard"
  ON public.user_progress FOR SELECT
  USING (true);
