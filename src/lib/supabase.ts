import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let supabaseUrl: string | undefined;
if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
  try {
    supabaseUrl = new URL(rawUrl).origin;
  } catch {
    supabaseUrl = rawUrl;
  }
}

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-anon-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

/**
 * Generates or retrieves an anonymous browser session ID for MVP social interactions
 * (likes, community memberships) without requiring a login wall.
 */
export function getSessionId(): string {
  const key = 'botanica_session_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}
