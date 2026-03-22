// Supabase klient
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Env proměnné
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Bez těhle to nepojede
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error("Chybí Supabase konfigurace. Zkontroluj VITE_SUPABASE_URL a VITE_SUPABASE_PUBLISHABLE_KEY.");
}

// Klient s uloženou session a auto refreshem tokenu
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});