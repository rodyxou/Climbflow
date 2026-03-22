-- Funkce pro smazání uživatelského účtu a všech jeho dat
CREATE OR REPLACE FUNCTION delete_user_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

-- Oprávnění pro přihlášené uživatele volat funkci smazání účtu
GRANT EXECUTE ON FUNCTION delete_user_account() TO authenticated;
