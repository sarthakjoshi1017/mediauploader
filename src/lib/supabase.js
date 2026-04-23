import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fallback for when the variables are not set yet to avoid crashing the app
export const supabase = supabaseUrl && supabaseUrl.startsWith('http') && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
