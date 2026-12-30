import {createClient} from '@supabase/supabase-js';
const defaultUrl = 'https://foilragutenfvqorauwd.supabase.co';
const defaultKey = 'sb_publishable_2jpTSMfnz6riyXDIJBEYDA_CDa2MPgD';
const viteUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const viteKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
const nextUrl = import.meta.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const nextKey = import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

function isValidSupabaseUrl(value: string) {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && !!parsed.hostname;
  } catch {
    return false;
  }
}

const configured = isValidSupabaseUrl(viteUrl) && viteKey
  ? {url: viteUrl, key: viteKey}
  : isValidSupabaseUrl(nextUrl) && nextKey
    ? {url: nextUrl, key: nextKey}
    : null;
const useDefaults = !configured;
const url = configured?.url ?? defaultUrl;
const key = configured?.key ?? defaultKey;
if (useDefaults) console.warn('[Supabase] Missing or invalid environment configuration; using Modeli default connection.');

function makeClient() {
  try {
    return createClient(url, key);
  } catch (error) {
    console.error('[Supabase] Client initialization failed.', error);
    return null;
  }
}
export const supabase = makeClient();
