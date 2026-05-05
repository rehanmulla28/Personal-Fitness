import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!supabaseUrl && !!supabaseAnonKey;

// Provide placeholders to prevent "supabaseUrl is required" crash during boot
export const supabase = createClient(
  supabaseUrl || 'https://placeholder-vanguard.supabase.co',
  supabaseAnonKey || 'placeholder-vanguard-key'
);
