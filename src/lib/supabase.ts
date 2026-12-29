import {createClient} from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL?.trim(), key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
if (Boolean(url) !== Boolean(key)) console.error('[Supabase] Configure both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live mode.');
export const supabase = url && key ? createClient(url, key) : null;
